import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { email as validEmail } from "@/lib/validation";
import {
  EMAIL_OTP_RESEND_COOLDOWN_MS,
  getAppOrigin,
  sendEmailVerificationOtp,
} from "@/lib/emailVerification";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_COOLDOWN_SECONDS = Math.ceil(EMAIL_OTP_RESEND_COOLDOWN_MS / 1000);
const GENERIC_RESEND_RESPONSE = {
  ok: true,
  emailSent: true,
  cooldownSeconds: DEFAULT_COOLDOWN_SECONDS,
  message: "If an unverified account exists for this email, a verification code has been sent.",
};

const ipResendBuckets = new Map();
const IP_RESEND_WINDOW_MS = 15 * 60 * 1000;
const IP_RESEND_MAX = 25;

function isIpRateLimited(req) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "unknown";
  if (ip === "unknown") return false;
  const now = Date.now();
  const timestamps = (ipResendBuckets.get(ip) || []).filter((ts) => now - ts < IP_RESEND_WINDOW_MS);
  if (timestamps.length >= IP_RESEND_MAX) {
    ipResendBuckets.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  if (ipResendBuckets.size > 500) ipResendBuckets.clear();
  ipResendBuckets.set(ip, timestamps);
  return false;
}

export async function POST(req) {
  try {
    if (isIpRateLimited(req)) {
      return NextResponse.json(
        {
          error: "Too many verification code requests. Please wait a few minutes before trying again.",
          emailSent: false,
        },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const email = validEmail(body?.email);
    if (!email) {
      return NextResponse.json(
        { error: "Enter a valid email address.", emailSent: false },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true, email: true, emailVerifiedAt: true },
    });

    // Return identical response for nonexistent or already-verified accounts
    // to prevent account enumeration.
    if (!user || user.emailVerifiedAt) {
      return NextResponse.json(GENERIC_RESEND_RESPONSE);
    }

    const result = await sendEmailVerificationOtp({
      user,
      origin: getAppOrigin(req),
    });

    // When blocked by per-account cooldown/rate-limit, return the same uniform response
    // without dispatching an email so attackers cannot probe account verification state.
    if (result.blocked) {
      return NextResponse.json(GENERIC_RESEND_RESPONSE);
    }

    if (!result.ok) {
      return NextResponse.json(
        {
          error: "We could not send the verification email. Please try again shortly.",
          emailSent: false,
        },
        { status: 503 }
      );
    }

    return NextResponse.json(GENERIC_RESEND_RESPONSE);
  } catch (error) {
    console.error("RESEND EMAIL OTP ERROR:", error);
    return NextResponse.json(
      { error: "Unable to send a new code right now. Please try again.", emailSent: false },
      { status: 500 }
    );
  }
}
