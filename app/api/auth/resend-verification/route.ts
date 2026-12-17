import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";

const resendVerificationSchema = z.object({
  email: z.string().trim().email("Please provide a valid email address"),
});

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid request payload" },
        { status: 400 },
      );
    }

    const parsed = resendVerificationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message || "Email is required",
        },
        { status: 400 },
      );
    }

    await auth.api.sendVerificationEmail({
      body: {
        email: parsed.data.email,
        callbackURL: `${process.env.NEXT_PUBLIC_APP_URL}/auth/verified-email`,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Resend verification error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to resend verification email" },
      { status: 500 },
    );
  }
}
