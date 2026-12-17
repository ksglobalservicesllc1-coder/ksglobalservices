"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth/auth";
import { verifySuperAdmin } from "@/lib/auth/check-auth";
import { getAuthDb } from "@/lib/db-client";
import { revalidatePath } from "next/cache";

const createAdminSchema = z.object({
  name: z.string().trim().min(2, "Name is too short"),
  email: z.string().trim().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  image: z.string().max(2048, "Image URL is too long").optional(),
});

export async function createAdmin(formData: FormData) {
  await verifySuperAdmin();

  const parsed = createAdminSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }
  const { name, email, password, image } = parsed.data;

  try {
    const newUser = await auth.api.createUser({
      body: {
        email,
        password,
        name,
        role: "admin",
        data: { image: image || undefined, emailVerified: true },
      },
      headers: await headers(),
    });

    revalidatePath("/admin/manageAdmin");
    return { success: true, user: newUser };
  } catch (error) {
    console.error("[createAdmin] failed:", error);
    return {
      success: false,
      error: "Failed to create admin.",
    };
  }
}

/**
 * Super Admin Action: Delete an Admin
 */
export async function deleteAdmin(userId: string) {
  const sessionUser = await verifySuperAdmin();

  if (!userId || !ObjectId.isValid(userId)) {
    return { success: false, error: "Invalid administrator ID." };
  }

  if (sessionUser.id === userId) {
    return { success: false, error: "You cannot delete your own account." };
  }

  try {
    const db = getAuthDb();
    const targetUser = await db
      .collection("user")
      .findOne({ _id: new ObjectId(userId) }, { projection: { role: 1 } });

    if (!targetUser) {
      return { success: false, error: "Administrator not found." };
    }

    if (targetUser.role === "super-admin") {
      return {
        success: false,
        error: "Super-admin accounts cannot be deleted here.",
      };
    }

    await auth.api.removeUser({
      body: {
        userId,
      },
      headers: await headers(),
    });

    revalidatePath("/admin/manageAdmin");
    return { success: true };
  } catch (error) {
    console.error("[deleteAdmin] failed:", error);
    return { success: false, error: "Failed to delete admin." };
  }
}
