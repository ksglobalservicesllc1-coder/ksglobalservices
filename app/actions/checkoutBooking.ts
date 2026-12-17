"use server";
import Stripe from "stripe";
import connectDB from "@/lib/db";
import { Booking } from "@/lib/models/Booking";
import { Event } from "@/lib/models/Event";
import mongoose from "mongoose";
import { createZoomMeeting } from "@/lib/zoom";
import { sendEmail } from "@/lib/email/sendEmail";
import {
  EMAIL_BRAND,
  escapeHtml,
  renderDetailCard,
  renderEmailButton,
  renderEmailLayout,
} from "@/lib/email/emailLayout";
import { getAuthDb } from "@/lib/db-client";
import { ObjectId } from "mongodb";
import { verifyUser } from "@/lib/auth/check-auth";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function createBookingCheckout({
  eventId,
  adminId,
  startTime,
  endTime,
  consultationType,
  phoneNumber,
}: {
  eventId: string;
  adminId: string;
  userId?: string;
  startTime: Date;
  endTime: Date;
  consultationType: "phone" | "video";
  phoneNumber?: string;
}) {
  await connectDB();
  const sessionUser = await verifyUser();
  const effectiveUserId = sessionUser.id;

  if (!mongoose.Types.ObjectId.isValid(eventId)) {
    throw new Error("Invalid event ID");
  }
  if (!mongoose.Types.ObjectId.isValid(adminId)) {
    throw new Error("Invalid admin ID");
  }
  if (consultationType !== "phone" && consultationType !== "video") {
    throw new Error("Invalid consultation type");
  }

  const trimmedPhone = phoneNumber?.trim();
  if (consultationType === "phone" && !trimmedPhone) {
    throw new Error("Phone number is required for phone consultations.");
  }

  const event = await Event.findById(eventId)
    .select("isFree durationMinutes price name isActive adminId")
    .lean<{
      _id: mongoose.Types.ObjectId;
      isFree?: boolean;
      durationMinutes: number;
      price: number;
      name: string;
      isActive?: boolean;
      adminId: mongoose.Types.ObjectId;
    } | null>();

  if (!event || event.isActive === false) {
    throw new Error("Event not found");
  }

  if (event.adminId.toString() !== adminId) {
    throw new Error("Event does not belong to the selected specialist.");
  }

  const now = new Date();
  const slotStartTime = new Date(startTime);
  if (Number.isNaN(slotStartTime.getTime()) || slotStartTime <= now) {
    throw new Error("Please select a valid future time slot.");
  }

  const computedEndTime = new Date(
    slotStartTime.getTime() + event.durationMinutes * 60_000,
  );
  const parsedEndTime = endTime ? new Date(endTime) : computedEndTime;
  const slotEndTime =
    !Number.isNaN(parsedEndTime.getTime()) &&
    Math.abs(parsedEndTime.getTime() - computedEndTime.getTime()) <= 60_000
      ? parsedEndTime
      : computedEndTime;

  const db = getAuthDb();
  const [userDetails, adminDetails] = await Promise.all([
    db
      .collection("user")
      .findOne(
        { _id: new ObjectId(effectiveUserId) },
        { projection: { name: 1, email: 1 } },
      ),
    db
      .collection("user")
      .findOne(
        {
          _id: new ObjectId(adminId),
          role: { $in: ["admin", "super-admin"] },
        },
        { projection: { name: 1, email: 1, role: 1 } },
      ),
  ]);

  if (!adminDetails) {
    throw new Error("Specialist not found");
  }

  if (consultationType === "video" && adminDetails.role !== "super-admin") {
    throw new Error("Video consultations are not available for this specialist.");
  }

  const adminObjectId = new mongoose.Types.ObjectId(adminId);

  // 1. Release expired pending holds for this slot so they don't block availability or unique index
  await Booking.updateMany(
    {
      adminId: adminObjectId,
      startTime: slotStartTime,
      status: "pending",
      expiresAt: { $lte: now },
    },
    { $set: { status: "expired" } },
  );

  // 2. Concurrency check: check if slot is actively booked or held
  const activeBooking = await Booking.findOne({
    adminId: adminObjectId,
    startTime: slotStartTime,
    $or: [
      { status: "confirmed" },
      { status: "pending", expiresAt: { $gt: now } },
    ],
  });

  if (activeBooking) {
    if (activeBooking.status === "confirmed") {
      throw new Error("This time slot is already booked or reserved.");
    }
    if (activeBooking.userId.toString() !== effectiveUserId) {
      throw new Error(
        "This time slot was just taken, please choose another one.",
      );
    }
  }

  const isFree = event.isFree ?? event.price === 0;
  if (!isFree && (!event.price || event.price <= 0)) {
    throw new Error("Invalid event price");
  }

  // ─── FREE CONSULTATION PATH ───────────────────────────────
  if (isFree) {
    await Booking.deleteMany({
      adminId: adminObjectId,
      startTime: slotStartTime,
      userId: new mongoose.Types.ObjectId(effectiveUserId),
      status: "pending",
    });

    let zoomJoinUrl: string | undefined;
    let zoomStartUrl: string | undefined;

    if (consultationType === "video") {
      const zoomData = await createZoomMeeting(
        `Consultation Booking (Free)`,
        slotStartTime,
        event.durationMinutes,
      );
      zoomJoinUrl = zoomData.joinUrl;
      zoomStartUrl = zoomData.startUrl;
    }

    let booking;
    try {
      booking = await Booking.create({
        eventId: new mongoose.Types.ObjectId(eventId),
        adminId: adminObjectId,
        userId: new mongoose.Types.ObjectId(effectiveUserId),
        startTime: slotStartTime,
        endTime: slotEndTime,
        consultationType,
        phoneNumber: consultationType === "phone" ? trimmedPhone : undefined,
        status: "confirmed",
        paymentStatus: "free",
        zoomJoinUrl,
        zoomStartUrl,
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      });
    } catch (err: unknown) {
      if (
        typeof err === "object" &&
        err !== null &&
        "code" in err &&
        (err as { code?: number }).code === 11000
      ) {
        throw new Error(
          "This time slot was just taken, please choose another one.",
        );
      }
      throw err;
    }

    const bookingId = booking._id.toString();

    try {
      const typeLabel =
        consultationType === "video" ? "Video call" : "Phone call";

      const emailTasks: Promise<unknown>[] = [];

      if (userDetails?.email) {
        emailTasks.push(
          sendEmail({
            to: userDetails.email,
            subject: "Booking Confirmed! | KS Global Services",
            html: renderEmailLayout({
              eyebrow: "Booking Confirmation",
              title: "Booking Confirmed",
              subtitle: "Your complimentary consultation is scheduled.",
              bodyHtml: `
                <p style="margin: 0 0 14px 0; font-size: 16px; font-weight: 600; color: ${EMAIL_BRAND.navy950};">
                  Hello ${escapeHtml(userDetails.name || "there")},
                </p>
                <p style="margin: 0 0 18px 0;">
                  Your free consultation is now scheduled and confirmed. Please visit your dashboard for full session details.
                </p>
                ${renderDetailCard({
                  heading: "Consultation Details",
                  rows: [
                    {
                      label: "Booking ID",
                      valueHtml: `<span style="color: ${EMAIL_BRAND.blue};">#${escapeHtml(bookingId.slice(-8))}</span>`,
                    },
                    {
                      label: "Consultation Type",
                      valueHtml: escapeHtml(typeLabel),
                    },
                  ],
                })}
                ${
                  zoomJoinUrl
                    ? renderEmailButton({
                        href: zoomJoinUrl,
                        label: "Join Video Meeting",
                        variant: "primary",
                      })
                    : ""
                }
              `,
              footerNote: "Thank you for choosing KS Global Services.",
            }),
          }),
        );
      }

      if (adminDetails?.email) {
        const adminDetailRows: Array<{ label: string; valueHtml: string }> = [
          {
            label: "Customer",
            valueHtml: escapeHtml(userDetails?.name ?? "Unknown"),
          },
          {
            label: "Email",
            valueHtml: escapeHtml(userDetails?.email ?? "Unknown"),
          },
          { label: "Type", valueHtml: escapeHtml(typeLabel) },
          ...(consultationType === "phone" && trimmedPhone
            ? [{ label: "Phone", valueHtml: escapeHtml(trimmedPhone) }]
            : []),
          {
            label: "Price",
            valueHtml: `<span style="display: inline-block; padding: 2px 10px; border-radius: 999px; background-color: ${EMAIL_BRAND.blueLight}; color: ${EMAIL_BRAND.navy900}; font-size: 12px; font-weight: 700;">Free</span>`,
          },
        ];

        emailTasks.push(
          sendEmail({
            to: adminDetails.email,
            subject: "New Free Consultation | KS Global Services",
            html: renderEmailLayout({
              eyebrow: "Admin Notification",
              title: "New Free Consultation",
              subtitle: "Please review your dashboard for complete booking details.",
              bodyHtml: `
                <p style="margin: 0 0 14px 0; font-size: 16px; font-weight: 600; color: ${EMAIL_BRAND.navy950};">
                  Hello ${escapeHtml(adminDetails.name || "Admin")},
                </p>
                <p style="margin: 0 0 18px 0;">
                  A new complimentary consultation has been booked on your calendar.
                </p>
                ${renderDetailCard({
                  heading: "Client & Session Details",
                  rows: adminDetailRows,
                })}
                ${
                  zoomStartUrl
                    ? renderEmailButton({
                        href: zoomStartUrl,
                        label: "Start Meeting",
                        variant: "dark",
                      })
                    : ""
                }
              `,
              footerNote: "KS Global Services Admin Notification",
            }),
          }),
        );
      }

      if (emailTasks.length > 0) {
        await Promise.all(emailTasks);
      }
    } catch (err) {
      console.error("Free booking notification failed:", err);
    }

    return {
      checkoutUrl: null,
      bookingId: booking._id.toString(),
      isFree: true,
    };
  }

  // ─── PAID CONSULTATION PATH ──────────────────────────────
  // Pending hold duration: 31 minutes (aligns with Stripe checkout minimum 30 minutes with buffer)
  const HOLD_DURATION_MS = 31 * 60 * 1000;
  const holdExpiresAt = new Date(Date.now() + HOLD_DURATION_MS);

  let booking;

  // Same user retrying: if the same user already has an active hold for this slot, resume/replace it
  if (
    activeBooking &&
    activeBooking.status === "pending" &&
    activeBooking.userId.toString() === effectiveUserId
  ) {
    activeBooking.eventId = new mongoose.Types.ObjectId(eventId);
    activeBooking.endTime = slotEndTime;
    activeBooking.consultationType = consultationType;
    activeBooking.phoneNumber =
      consultationType === "phone" ? trimmedPhone : undefined;
    activeBooking.expiresAt = holdExpiresAt;
    activeBooking.paymentStatus = "unpaid";
    await activeBooking.save();
    booking = activeBooking;
  } else {
    try {
      booking = await Booking.create({
        eventId: new mongoose.Types.ObjectId(eventId),
        adminId: adminObjectId,
        userId: new mongoose.Types.ObjectId(effectiveUserId),
        startTime: slotStartTime,
        endTime: slotEndTime,
        consultationType,
        phoneNumber: consultationType === "phone" ? trimmedPhone : undefined,
        status: "pending",
        paymentStatus: "unpaid",
        expiresAt: holdExpiresAt,
      });
    } catch (err: unknown) {
      if (
        typeof err === "object" &&
        err !== null &&
        "code" in err &&
        (err as { code?: number }).code === 11000
      ) {
        throw new Error(
          "This time slot was just taken, please choose another one.",
        );
      }
      throw err;
    }
  }

  const stripeExpiresAt = Math.floor(holdExpiresAt.getTime() / 1000);
  let session: Stripe.Checkout.Session;
  try {
    session = await stripe.checkout.sessions.create({
      mode: "payment",
      expires_at: stripeExpiresAt,
      line_items: [
        {
          price_data: {
            currency: "usd",
            unit_amount: Math.round(event.price * 100),
            product_data: { name: event.name },
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/booking/success?id=${booking._id}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/booking/cancel`,
      metadata: {
        bookingId: booking._id.toString(),
      },
    });
  } catch (stripeError) {
    // If Stripe creation fails, release hold immediately so slot is not blocked
    await Booking.findByIdAndDelete(booking._id);
    throw stripeError;
  }

  booking.stripeSessionId = session.id;
  await booking.save();

  return { checkoutUrl: session.url };
}
