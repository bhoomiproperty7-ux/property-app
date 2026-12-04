import { after, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { email as validEmail } from "@/lib/validation";
import {
  EMAIL_OTP_MAX_ATTEMPTS,
  getAppOrigin,
  verifyDummyEmailOtpHash,
  verifyEmailOtpHash,
} from "@/lib/emailVerification";
import { notifyEmail } from "@/lib/mailer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const GENERIC_VERIFY_ERROR =
  "Invalid or expired verification code. Please check the code or request a new one.";

const ipVerifyBuckets = new Map();
const IP_VERIFY_WINDOW_MS = 15 * 60 * 1000;
const IP_VERIFY_MAX = 40;

function isIpRateLimited(req) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "unknown";
  if (ip === "unknown") return false;
  const now = Date.now();
  const timestamps = (ipVerifyBuckets.get(ip) || []).filter((ts) => now - ts < IP_VERIFY_WINDOW_MS);
  if (timestamps.length >= IP_VERIFY_MAX) {
    ipVerifyBuckets.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  if (ipVerifyBuckets.size > 500) ipVerifyBuckets.clear();
  ipVerifyBuckets.set(ip, timestamps);
  return false;
}

export async function POST(req) {
  try {
    if (isIpRateLimited(req)) {
      return NextResponse.json(
        { error: "Too many verification attempts. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const email = validEmail(body?.email);
    const otp = typeof body?.otp === "string" ? body.otp.trim() : "";

    if (!email || !/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { error: "Enter the six-digit code sent to your email." },
        { status: 400 }
      );
    }

    const now = new Date();

    const outcome = await prisma.$transaction(async (tx) => {
      // Lock the user row to serialize concurrent OTP verification and resend operations.
      const [user] = await tx.$queryRaw`
        SELECT id, name, email, "emailVerifiedAt"
        FROM "User"
        WHERE email = ${email}
        FOR UPDATE
      `;

      if (!user || user.emailVerifiedAt) {
        verifyDummyEmailOtpHash(otp);
        return { ok: false };
      }

      const activeToken = await tx.emailVerificationToken.findFirst({
        where: {
          userId: user.id,
          usedAt: null,
          invalidatedAt: null,
          expiresAt: { gt: now },
        },
        orderBy: { createdAt: "desc" },
        select: { id: true, tokenHash: true, attempts: true },
      });

      if (!activeToken) {
        verifyDummyEmailOtpHash(otp);
        return { ok: false };
      }

      if (activeToken.attempts >= EMAIL_OTP_MAX_ATTEMPTS) {
        await tx.emailVerificationToken.updateMany({
          where: { id: activeToken.id, usedAt: null, invalidatedAt: null },
          data: { invalidatedAt: now },
        });
        return { ok: false };
      }

      if (!verifyEmailOtpHash(user.id, otp, activeToken.tokenHash)) {
        // Atomic single-statement attempt increment and threshold invalidation.
        await tx.$executeRaw`
          UPDATE "EmailVerificationToken"
          SET
            "attempts" = "attempts" + 1,
            "invalidatedAt" = CASE
              WHEN "attempts" + 1 >= ${EMAIL_OTP_MAX_ATTEMPTS} THEN COALESCE("invalidatedAt", ${now})
              ELSE "invalidatedAt"
            END
          WHERE "id" = ${activeToken.id}
            AND "usedAt" IS NULL
            AND "invalidatedAt" IS NULL
        `;
        return { ok: false };
      }

      const consumed = await tx.emailVerificationToken.updateMany({
        where: {
          id: activeToken.id,
          usedAt: null,
          invalidatedAt: null,
          expiresAt: { gt: now },
          attempts: { lt: EMAIL_OTP_MAX_ATTEMPTS },
        },
        data: { usedAt: now },
      });

      if (consumed.count !== 1) {
        return { ok: false };
      }

      await tx.emailVerificationToken.updateMany({
        where: { userId: user.id, usedAt: null, invalidatedAt: null },
        data: { invalidatedAt: now },
      });

      const verifiedUser = await tx.user.updateMany({
        where: { id: user.id, emailVerifiedAt: null },
        data: { emailVerifiedAt: now },
      });

      if (verifiedUser.count !== 1) {
        return { ok: false };
      }

      return { ok: true, user };
    }, { maxWait: 10000, timeout: 15000 });

    if (!outcome.ok) {
      return NextResponse.json({ error: GENERIC_VERIFY_ERROR }, { status: 400 });
    }

    const origin = getAppOrigin(req);
    after(async () => {
      await notifyEmail({
        to: outcome.user.email,
        subject: "Welcome to Yourdreamland",
        heading: `Welcome, ${outcome.user.name || "there"}`,
        message:
          "Your email is verified and your Yourdreamland account is ready. You can now browse properties and manage your activity from the dashboard.",
        action: { label: "Log in to Yourdreamland", url: `${origin}/login` },
      }).catch((err) => console.error("Welcome email background error:", err?.message));
    });

    return NextResponse.json({
      ok: true,
      message: "Email verified successfully. Your account is ready—please log in.",
    });
  } catch (error) {
    console.error("EMAIL VERIFICATION ERROR:", error);
    return NextResponse.json(
      { error: "Unable to verify your email right now. Please try again." },
      { status: 500 }
    );
  }
}
