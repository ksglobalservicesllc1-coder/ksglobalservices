import { v2 as cloudinary } from "cloudinary";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";

export async function POST(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.user.role !== "admin" && session.user.role !== "super-admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!apiSecret) {
    return NextResponse.json(
      { error: "Upload signing is not configured" },
      { status: 500 },
    );
  }

  let body: { paramsToSign?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid paramsToSign payload" },
      { status: 400 },
    );
  }

  const paramsToSign = body?.paramsToSign;
  if (
    typeof paramsToSign !== "object" ||
    paramsToSign === null ||
    Array.isArray(paramsToSign)
  ) {
    return NextResponse.json(
      { error: "Invalid paramsToSign payload" },
      { status: 400 },
    );
  }

  const signature = cloudinary.utils.api_sign_request(
    paramsToSign as Record<string, string | number | boolean>,
    apiSecret,
  );

  return NextResponse.json({ signature });
}
