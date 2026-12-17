import { headers } from "next/headers";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import connectDB from "@/lib/db";
import { getAuthDb } from "@/lib/db-client";
import { Booking } from "@/lib/models/Booking";
import { Event } from "@/lib/models/Event";
import { ObjectId } from "mongodb";
import { sendEmail } from "@/lib/email/sendEmail";
import {
  EMAIL_BRAND,
  escapeHtml,
  renderDetailCard,
  renderEmailButton,
  renderEmailLayout,
} from "@/lib/email/emailLayout";
import { createZoomMeeting } from "@/lib/zoom";
import { getAdminTimezoneById } from "@/app/actions/timezoneAction";
import { DEFAULT_TIMEZONE } from "@/lib/constants/time-zones";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  const body = await req.text();
  const sig = (await headers()).get("stripe-signature")!;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch {
    return NextResponse.json({ error: "Webhook error" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const bookingId = session.metadata?.bookingId;

    if (!bookingId) {
      return NextResponse.json({ error: "No bookingId" }, { status: 400 });
    }

    await connectDB();

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    // Prevent double-processing
    if (booking.paymentStatus === "paid") {
      return NextResponse.json({ received: true });
    }

    // Create Zoom meeting if video
    let zoomJoinUrl: string | undefined;
    let zoomStartUrl: string | undefined;

    if (booking.consultationType === "video") {
      const bookingEvent = await Event.findById(booking.eventId)
        .select("durationMinutes")
        .lean<{ durationMinutes?: number } | null>();
      const slotDurationMinutes = Math.round(
        (new Date(booking.endTime).getTime() -
          new Date(booking.startTime).getTime()) /
          60_000,
      );
      const durationMinutes =
        typeof bookingEvent?.durationMinutes === "number" &&
        bookingEvent.durationMinutes > 0
          ? bookingEvent.durationMinutes
          : Number.isFinite(slotDurationMinutes) && slotDurationMinutes > 0
            ? slotDurationMinutes
            : 30;

      const zoomData = await createZoomMeeting(
        `Consultation Booking #${bookingId.toString().slice(-8)}`,
        booking.startTime,
        durationMinutes,
      );
      zoomJoinUrl = zoomData.joinUrl;
      zoomStartUrl = zoomData.startUrl;
    }

    // Update booking
    booking.status = "confirmed";
    booking.paymentStatus = "paid";
    booking.paymentIntentId = session.payment_intent as string;
    booking.zoomJoinUrl = zoomJoinUrl;
    booking.zoomStartUrl = zoomStartUrl;

    try {
      await booking.save();
    } catch (saveError: unknown) {
      if (
        typeof saveError === "object" &&
        saveError !== null &&
        "code" in saveError &&
        (saveError as { code?: number }).code === 11000
      ) {
        console.error(
          "Duplicate confirmed booking detected in Stripe webhook (E11000):",
          {
            bookingId,
            adminId: booking.adminId,
            startTime: booking.startTime,
          },
        );
        booking.status = "conflict";
        booking.paymentStatus = "paid";
        await booking.save();
        return NextResponse.json({
          received: true,
          status: "conflict",
          message: "Double booking detected; flagged for admin resolution",
        });
      }
      throw saveError;
    }

    try {
      const db = getAuthDb();

      const [userDetails, adminDetails] = await Promise.all([
        db
          .collection("user")
          .findOne(
            { _id: new ObjectId(booking.userId) },
            { projection: { name: 1, email: 1 } },
          ),
        db
          .collection("user")
          .findOne(
            { _id: new ObjectId(booking.adminId) },
            { projection: { name: 1, email: 1 } },
          ),
      ]);

      const amount = ((session.amount_total ?? 0) / 100).toFixed(2);
      const currency = session.currency?.toUpperCase();

      const emailTasks: Promise<unknown>[] = [];

      // USER EMAIL
      if (userDetails?.email) {
        emailTasks.push(
          sendEmail({
            to: userDetails.email,
            subject: "Booking Confirmed! | KS Global Services",
            html: renderEmailLayout({
              eyebrow: "Booking Confirmation",
              title: "Booking Confirmed",
              subtitle: "Your payment succeeded and your consultation is scheduled.",
              bodyHtml: `
                <p style="margin: 0 0 14px 0; font-size: 16px; font-weight: 600; color: ${EMAIL_BRAND.navy950};">
                  Hello ${escapeHtml(userDetails.name || "there")},
                </p>
                <p style="margin: 0 0 18px 0;">
                  Your payment was successful. Your professional consultation is now scheduled and confirmed.
                </p>
                ${renderDetailCard({
                  heading: "Consultation Details",
                  rows: [
                    {
                      label: "Booking ID",
                      valueHtml: `<span style="color: ${EMAIL_BRAND.blue};">#${escapeHtml(bookingId.toString().slice(-8))}</span>`,
                    },
                    {
                      label: "Amount Paid",
                      valueHtml: `${escapeHtml(amount)} ${escapeHtml(currency || "")}`,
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

      // ADMIN EMAIL
      if (adminDetails?.email) {
        const adminTimezone = await getAdminTimezoneById(
          booking.adminId.toString(),
        ).catch(() => DEFAULT_TIMEZONE);
        const startDate = new Date(booking.startTime);
        const endDate = new Date(booking.endTime);
        const formattedDate = startDate.toLocaleDateString("en-US", {
          weekday: "short",
          month: "long",
          day: "numeric",
          year: "numeric",
          timeZone: adminTimezone,
        });
        const formattedTime = `${startDate.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          timeZone: adminTimezone,
        })} – ${endDate.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          timeZone: adminTimezone,
          timeZoneName: "short",
        })}`;

        emailTasks.push(
          sendEmail({
            to: adminDetails.email,
            subject: "New Booking Confirmed | KS Global Services",
            html: renderEmailLayout({
              eyebrow: "Admin Notification",
              title: "New Booking Received",
              subtitle: "A client consultation has been paid and confirmed.",
              bodyHtml: `
                <p style="margin: 0 0 14px 0; font-size: 16px; font-weight: 600; color: ${EMAIL_BRAND.navy950};">
                  Hello ${escapeHtml(adminDetails?.name || "Admin")},
                </p>
                <p style="margin: 0 0 18px 0;">
                  A new client consultation has been booked and payment has been confirmed.
                </p>
                ${renderDetailCard({
                  heading: "Consultation Details",
                  rows: [
                    {
                      label: "Booking ID",
                      valueHtml: `<span style="color: ${EMAIL_BRAND.blue};">#${escapeHtml(bookingId.toString().slice(-8))}</span>`,
                    },
                    {
                      label: "Customer",
                      valueHtml: escapeHtml(userDetails?.name || "Unknown"),
                    },
                    {
                      label: "Email",
                      valueHtml: escapeHtml(userDetails?.email || "Unknown"),
                    },
                    { label: "Date", valueHtml: escapeHtml(formattedDate) },
                    { label: "Time", valueHtml: escapeHtml(formattedTime) },
                    {
                      label: "Amount Paid",
                      valueHtml: `${escapeHtml(amount)} ${escapeHtml(currency || "")}`,
                    },
                  ],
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
              footerNote: "KS Global Services Notification",
            }),
          }),
        );
      }

      if (emailTasks.length > 0) {
        await Promise.all(emailTasks);
      }
    } catch (err) {
      console.error("Post-payment notification failed:", err);
    }
  }

  return NextResponse.json({ received: true });
}
