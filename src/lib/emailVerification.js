import { createHmac, randomInt, timingSafeEqual } from "crypto";

import { prisma } from "@/lib/prisma";
import { notifyEmail } from "@/lib/mailer";

export const EMAIL_OTP_TTL_MS = 10 * 60 * 1000;
export const EMAIL_OTP_RESEND_COOLDOWN_MS = 60 * 1000;
export const EMAIL_OTP_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
export const EMAIL_OTP_RATE_LIMIT_MAX = 5;
export const EMAIL_OTP_MAX_ATTEMPTS = 5;

function otpSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be set before email verification can be used");
  }
  return secret;
}

export function getAppOrigin(req) {
  if (req) {
    const forwardedHost = req.headers?.get?.("x-forwarded-host")?.split(",")[0]?.trim();
    const forwardedProto = req.headers?.get?.("x-forwarded-proto")?.split(",")[0]?.trim();
    if (forwardedHost) {
      return `${forwardedProto || "https"}://${forwardedHost}`;
    }
    try {
      return new URL(req.url).origin;
    } catch {
      // Fall back to configured app URL below
    }
  }
  return (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:3000"
  );
}

export function createEmailOtp() {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function hashEmailOtp(userId, otp) {
  return createHmac("sha256", otpSecret()).update(`${userId}:${otp}`).digest("hex");
}

export function verifyEmailOtpHash(userId, otp, expectedHash) {
  if (!expectedHash || typeof expectedHash !== "string") return false;
  const actual = Buffer.from(hashEmailOtp(userId, otp), "utf8");
  const expected = Buffer.from(expectedHash, "utf8");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

const DUMMY_OTP_HASH = "0".repeat(64);

export function verifyDummyEmailOtpHash(otp) {
  return verifyEmailOtpHash("nonexistent-user", String(otp || "000000"), DUMMY_OTP_HASH);
}

function computeOtpSendStatus(recentTokens, now) {
  const latest = recentTokens[0] || null;
  const hasActiveOtp = Boolean(
    latest &&
      !latest.usedAt &&
      !latest.invalidatedAt &&
      latest.expiresAt.getTime() > now
  );

  if (recentTokens.length >= EMAIL_OTP_RATE_LIMIT_MAX) {
    const oldestInWindow = recentTokens[EMAIL_OTP_RATE_LIMIT_MAX - 1];
    const resetAt = oldestInWindow.createdAt.getTime() + EMAIL_OTP_RATE_LIMIT_WINDOW_MS;
    const retryAfterSeconds = Math.max(1, Math.ceil((resetAt - now) / 1000));
    return {
      canSend: false,
      reason: "rate_limited",
      retryAfterSeconds,
      hasActiveOtp,
    };
  }

  if (latest) {
    const cooldownUntil = latest.createdAt.getTime() + EMAIL_OTP_RESEND_COOLDOWN_MS;
    if (cooldownUntil > now) {
      const retryAfterSeconds = Math.max(1, Math.ceil((cooldownUntil - now) / 1000));
      return {
        canSend: false,
        reason: "cooldown",
        retryAfterSeconds,
        hasActiveOtp,
      };
    }
  }

  return {
    canSend: true,
    reason: "ok",
    retryAfterSeconds: 0,
    hasActiveOtp,
  };
}

export async function getEmailOtpSendStatus(userId) {
  const now = Date.now();
  const windowStart = new Date(now - EMAIL_OTP_RATE_LIMIT_WINDOW_MS);

  const recentTokens = await prisma.emailVerificationToken.findMany({
    where: {
      userId,
      createdAt: { gte: windowStart },
    },
    orderBy: { createdAt: "desc" },
    take: EMAIL_OTP_RATE_LIMIT_MAX,
    select: {
      id: true,
      createdAt: true,
      expiresAt: true,
      usedAt: true,
      invalidatedAt: true,
    },
  });

  return computeOtpSendStatus(recentTokens, now);
}

export async function sendEmailVerificationOtp({
  user,
  origin,
  skipRateLimitCheck = false,
  isNewUser = false,
}) {
  const otp = createEmailOtp();
  const tokenHash = hashEmailOtp(user.id, otp);
  const now = new Date();
  const nowMs = now.getTime();
  const expiresAt = new Date(nowMs + EMAIL_OTP_TTL_MS);
  const windowStart = new Date(nowMs - EMAIL_OTP_RATE_LIMIT_WINDOW_MS);

  // Serialize OTP issuance per user via a row-level lock on User so concurrent
  // resend/login requests cannot bypass cooldown or rate limits.
  const txResult = await prisma.$transaction(async (tx) => {
    const [lockedUser] = await tx.$queryRaw`
      SELECT id, "emailVerifiedAt"
      FROM "User"
      WHERE id = ${user.id}
      FOR UPDATE
    `;

    if (!lockedUser) {
      return { blocked: true, reason: "not_found", retryAfterSeconds: 0, hasActiveOtp: false };
    }

    if (lockedUser.emailVerifiedAt) {
      return { blocked: true, reason: "already_verified", retryAfterSeconds: 0, hasActiveOtp: false };
    }

    if (!skipRateLimitCheck) {
      const recentTokens = await tx.emailVerificationToken.findMany({
        where: {
          userId: user.id,
          createdAt: { gte: windowStart },
        },
        orderBy: { createdAt: "desc" },
        take: EMAIL_OTP_RATE_LIMIT_MAX,
        select: {
          id: true,
          createdAt: true,
          expiresAt: true,
          usedAt: true,
          invalidatedAt: true,
        },
      });

      const status = computeOtpSendStatus(recentTokens, nowMs);
      if (!status.canSend) {
        return {
          blocked: true,
          reason: status.reason,
          retryAfterSeconds: status.retryAfterSeconds,
          hasActiveOtp: status.hasActiveOtp,
        };
      }
    }

    if (!isNewUser) {
      await tx.emailVerificationToken.updateMany({
        where: { userId: user.id, usedAt: null, invalidatedAt: null },
        data: { invalidatedAt: now },
      });
    }

    const createdToken = await tx.emailVerificationToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
      select: { id: true },
    });

    return { blocked: false, tokenId: createdToken.id };
  }, { maxWait: 10000, timeout: 15000 });

  if (txResult.blocked) {
    return {
      ok: false,
      blocked: true,
      reason: txResult.reason,
      retryAfterSeconds: txResult.retryAfterSeconds,
      hasActiveOtp: txResult.hasActiveOtp,
    };
  }

  const appOrigin = origin || getAppOrigin();
  const result = await notifyEmail({
    to: user.email,
    subject: "Your Yourdreamland email verification code",
    heading: "Verify your email address",
    message: `Hello ${user.name || "there"},\n\nYour Yourdreamland verification code is ${otp}. It expires in 10 minutes. Do not share this code with anyone.`,
    action: {
      label: "Verify your email",
      url: `${appOrigin}/verify-email?email=${encodeURIComponent(user.email)}`,
    },
  });

  if (!result?.ok) {
    // Remove unsent token so a transient SMTP error does not trigger a 60s cooldown lockout.
    await prisma.emailVerificationToken
      .deleteMany({ where: { id: txResult.tokenId, usedAt: null } })
      .catch(() => {});
    return { ok: false, error: result?.error || "Email delivery failed" };
  }

  return {
    ok: true,
    messageId: result.messageId,
    cooldownSeconds: Math.ceil(EMAIL_OTP_RESEND_COOLDOWN_MS / 1000),
    expiresAt: expiresAt.toISOString(),
  };
}
