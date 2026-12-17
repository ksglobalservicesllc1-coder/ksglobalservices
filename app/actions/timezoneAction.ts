"use server";

import { z } from "zod";
import Timezone from "@/lib/models/Timezone";
import connectDB from "@/lib/db";
import { verifyAdmin } from "@/lib/auth/check-auth";
import { DEFAULT_TIMEZONE, TIMEZONES } from "@/lib/constants/time-zones";
import { invalidateCachedTimezone } from "@/lib/timezone-cache";

const timezoneSchema = z.enum(TIMEZONES);

// ADMIN ONLY
export async function setAdminTimezone(timezone: string) {
  await connectDB();

  const user = await verifyAdmin();
  const parsed = timezoneSchema.safeParse(timezone);
  if (!parsed.success) {
    return { success: false, error: "Invalid timezone selected" };
  }

  const adminId = user.id;

  const config = await Timezone.findOneAndUpdate(
    { adminId },
    { timezone: parsed.data },
    { new: true, upsert: true, runValidators: true },
  ).lean();

  invalidateCachedTimezone(adminId);

  return {
    success: true,
    data: JSON.parse(JSON.stringify(config)),
  };
}

// 2. Update your existing getAdminTimezone (for the Admin Settings page)
export async function getAdminTimezone() {
  await connectDB();
  const user = await verifyAdmin();
  return getAdminTimezoneById(user.id);
}

// PUBLIC (no verifyAdmin)
export async function getAdminTimezoneById(adminId: string): Promise<string> {
  await connectDB();

  const config = await Timezone.findOne({ adminId })
    .select("timezone")
    .lean<{ timezone?: string } | null>();

  if (!config || !config.timezone) {
    return DEFAULT_TIMEZONE;
  }

  return config.timezone;
}
