"use server";

import connectDB from "@/lib/db";
import { getAuthDb } from "@/lib/db-client";
import { EVENTS_CATEGORIES } from "@/lib/constants/event-categories";
import { Event } from "@/lib/models/Event";
import { ObjectId } from "mongodb";

export default async function fetchAdminsByEventCategory(category: string) {
  try {
    if (
      typeof category !== "string" ||
      !(EVENTS_CATEGORIES as readonly string[]).includes(category)
    ) {
      return [];
    }

    await connectDB();

    const events = await Event.find({
      name: category,
      isActive: true,
    })
      .select("adminId")
      .lean();

    if (!events.length) return [];

    const adminIds = Array.from(
      new Set(events.map((e) => e.adminId.toString())),
    ).map((id) => new ObjectId(id));

    const db = getAuthDb();

    const admins = await db
      .collection("user")
      .find(
        {
          _id: { $in: adminIds },
          role: { $in: ["admin", "super-admin"] },
        },
        {
          projection: { name: 1, image: 1 },
        },
      )
      .toArray();

    return JSON.parse(JSON.stringify(admins));
  } catch (error) {
    console.error(
      "Error fetching admins:",
      (error as Error)?.name,
      (error as Error)?.message,
    );
    return [];
  }
}
