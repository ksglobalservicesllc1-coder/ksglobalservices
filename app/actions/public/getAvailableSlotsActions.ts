"use server";

import connectDB from "@/lib/db";
import { Schedule } from "@/lib/models/Schedule";
import { Booking } from "@/lib/models/Booking";
import { Event } from "@/lib/models/Event";
import { Types } from "mongoose";
import { getAdminTimezoneById } from "@/app/actions/timezoneAction";
import { convertToUTC, convertFromUTC } from "@/lib/timezone-converter";
import { DEFAULT_TIMEZONE } from "@/lib/constants/time-zones";
import { getCachedTimezone, setCachedTimezone } from "@/lib/timezone-cache";

export interface AvailableSlot {
  startTime: Date;
  endTime: Date;
  availableSpots: number;
  isAvailable: boolean;
}

interface TimeRange {
  start: Date;
  end: Date;
}

export async function getAvailableSlots(
  adminId: string,
  eventId: string,
  dateString: string,
): Promise<AvailableSlot[]> {
  try {
    await connectDB();

    if (!Types.ObjectId.isValid(adminId)) {
      throw new Error("Invalid adminId");
    }

    if (!Types.ObjectId.isValid(eventId)) {
      throw new Error("Invalid eventId");
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      throw new Error("Invalid date format. Expected YYYY-MM-DD");
    }

    const adminObjectId = new Types.ObjectId(adminId);
    const eventObjectId = new Types.ObjectId(eventId);

    let adminTimezone: string = DEFAULT_TIMEZONE;

    try {
      const cached = getCachedTimezone(adminId);

      if (cached) {
        adminTimezone = cached;
      } else {
        adminTimezone = await getAdminTimezoneById(adminId);
        setCachedTimezone(adminId, adminTimezone);
      }
    } catch (error) {
      console.warn(`Using default timezone ${DEFAULT_TIMEZONE}:`, error);
    }

    const event = await Event.findById(eventObjectId)
      .select("durationMinutes bufferMinutes minimumNoticeMinutes")
      .lean();

    if (!event) {
      throw new Error("Event not found");
    }

    const eventDuration = event.durationMinutes;
    const bufferMinutes = event.bufferMinutes || 0;
    const minimumNoticeMinutes = event.minimumNoticeMinutes || 0;

    const startOfDay = new Date(`${dateString}T00:00:00.000Z`);
    if (isNaN(startOfDay.getTime())) {
      throw new Error("Invalid date");
    }

    const dayNames = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];

    const dayOfWeek = dayNames[startOfDay.getUTCDay()];

    const schedule = await Schedule.findOne({
      adminId: adminObjectId,
      dayOfWeek,
    }).lean();

    if (!schedule?.timeSlots?.length) {
      return [];
    }

    const enabledSlots = schedule.timeSlots.filter(
      (slot: {
        isEnabled?: boolean;
        startTime: string | Date;
        endTime: string | Date;
      }) => slot.isEnabled,
    );

    if (enabledSlots.length === 0) {
      return [];
    }

    const now = new Date();
    const minStartTime = new Date(
      now.getTime() + minimumNoticeMinutes * 60 * 1000,
    );

    const targetDate = new Date(`${dateString}T12:00:00.000Z`);
    const dayStartUTC = convertToUTC("00:00", adminTimezone, targetDate);
    const dayEndUTC = new Date(
      convertToUTC("23:59", adminTimezone, targetDate).getTime() + 59_999,
    );

    const existingBookings = await Booking.find(
      {
        adminId: adminObjectId,
        startTime: { $lt: dayEndUTC },
        endTime: { $gt: dayStartUTC },
        $or: [
          { status: "confirmed" },
          { status: "pending", expiresAt: { $gt: now } },
        ],
      },
      {
        startTime: 1,
        endTime: 1,
        _id: 0,
      },
    ).lean();

    const allPossibleSlots: TimeRange[] = [];

    for (const timeSlot of enabledSlots) {
      const startTimeStr =
        typeof timeSlot.startTime === "string" &&
        !timeSlot.startTime.includes("T")
          ? timeSlot.startTime
          : convertFromUTC(timeSlot.startTime, adminTimezone);

      const endTimeStr =
        typeof timeSlot.endTime === "string" && !timeSlot.endTime.includes("T")
          ? timeSlot.endTime
          : convertFromUTC(timeSlot.endTime, adminTimezone);

      const dayStart = convertToUTC(startTimeStr, adminTimezone, targetDate);
      const dayEnd = convertToUTC(endTimeStr, adminTimezone, targetDate);

      let currentStart = new Date(dayStart);

      const slotDurationMs = eventDuration * 60 * 1000;
      const stepMs = (eventDuration + bufferMinutes) * 60 * 1000;

      while (currentStart.getTime() + slotDurationMs <= dayEnd.getTime()) {
        allPossibleSlots.push({
          start: new Date(currentStart),
          end: new Date(currentStart.getTime() + slotDurationMs),
        });

        currentStart = new Date(currentStart.getTime() + stepMs);
      }
    }

    allPossibleSlots.sort((a, b) => a.start.getTime() - b.start.getTime());

    const bookedRanges = existingBookings.map((booking) => ({
      start: new Date(booking.startTime),
      end: new Date(booking.endTime),
    }));

    const availableSlots: AvailableSlot[] = [];

    for (const slot of allPossibleSlots) {
      if (slot.start < minStartTime) continue;
      if (slot.start < now) continue;

      let isOverlapping = false;

      for (const booked of bookedRanges) {
        if (slot.start < booked.end && slot.end > booked.start) {
          isOverlapping = true;
          break;
        }
      }

      if (!isOverlapping) {
        availableSlots.push({
          startTime: slot.start,
          endTime: slot.end,
          availableSpots: 1,
          isAvailable: true,
        });
      }
    }

    return availableSlots.slice(0, 50);
  } catch (error) {
    console.error(
      "Error fetching available slots:",
      (error as Error)?.name,
      (error as Error)?.message,
    );
    return [];
  }
}
