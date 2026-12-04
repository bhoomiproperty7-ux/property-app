import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword, signToken, AUTH_COOKIE, AUTH_COOKIE_OPTIONS } from "@/lib/auth";
import { email } from "@/lib/validation";
import { buildLoginPhoneCandidates } from "@/lib/phoneCountries";
import { getAppOrigin, sendEmailVerificationOtp } from "@/lib/emailVerification";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Precomputed bcrypt hash (cost 12) used when no user matches, so invalid logins
// take comparable CPU time and do not leak account existence via response timing.
const DUMMY_PASSWORD_HASH = "$2b$12$C6UzMDM.H6dfI/f/IKcEe.W7P6yQz6i2pQ7h0vQ5P3M9oN8H3K8yW";

function loginIdentifiers(body) {
  const candidates = [body.emailOrPhone, body.email, body.mobile, body.phone]
    .filter((value) => typeof value === "string")
    .map((value) => value.trim())
    .filter(Boolean);
  const countryIso =
    typeof body.phoneCountry === "string" && body.phoneCountry.trim()
      ? body.phoneCountry.trim().toUpperCase()
      : undefined;
  const emails = [...new Set(candidates.map(email).filter(Boolean))];
  const phones = [
    ...new Set(
      candidates.flatMap((value) => {
        if (value.includes("@")) return [];
        return buildLoginPhoneCandidates(value, countryIso);
      })
    ),
  ];
  return { emails, phones };
}

export async function POST(req) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body.password !== "string" || !body.password) {
      return NextResponse.json({ error: "Email/phone and password are required" }, { status: 400 });
    }

    const { emails, phones } = loginIdentifiers(body);
    if (!emails.length && !phones.length) {
      return NextResponse.json({ error: "Enter a valid email or mobile number" }, { status: 400 });
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          ...emails.map((value) => ({ email: value })),
          ...phones.map((value) => ({ phone: value })),
        ],
      },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
        role: true,
        sessionVersion: true,
        emailVerifiedAt: true,
      },
    });
    const passwordValid = user
      ? await verifyPassword(body.password, user.passwordHash)
      : await verifyPassword(body.password, DUMMY_PASSWORD_HASH).then(() => false);
    if (!user || !passwordValid) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }
    if (user.role === "SUPER_ADMIN") {
      return NextResponse.json(
        {
          error: "Super Admin cannot login from this portal.",
          isSuperAdmin: true,
        },
        { status: 403 }
      );
    }

    if (!user.emailVerifiedAt) {
      const origin = getAppOrigin(req);
      const otpResult = await sendEmailVerificationOtp({ user, origin }).catch((err) => {
        console.error("Login auto-OTP send error:", err?.message || err);
        return { ok: false, error: err?.message || "Email delivery failed" };
      });

      if (otpResult.ok) {
        return NextResponse.json(
          {
            error: "Please verify your email before logging in. We sent a verification code to your email.",
            requiresEmailVerification: true,
            email: user.email,
            emailSent: true,
            cooldownSeconds: otpResult.cooldownSeconds,
            message: "We sent a six-digit verification code to your email.",
          },
          { status: 403 }
        );
      }

      if (otpResult.blocked && otpResult.reason === "cooldown") {
        return NextResponse.json(
          {
            error: "Please verify your email before logging in. A verification code was recently sent.",
            requiresEmailVerification: true,
            email: user.email,
            emailSent: false,
            cooldownActive: true,
            retryAfterSeconds: otpResult.retryAfterSeconds,
            message: `A verification code was recently sent to your email. Please check your inbox or wait ${otpResult.retryAfterSeconds} seconds to request a new code.`,
          },
          { status: 403 }
        );
      }

      if (otpResult.blocked && otpResult.reason === "rate_limited") {
        return NextResponse.json(
          {
            error: "Too many verification codes requested. Please wait before requesting another code.",
            requiresEmailVerification: true,
            email: user.email,
            emailSent: false,
            rateLimited: true,
            retryAfterSeconds: otpResult.retryAfterSeconds,
            message: `Too many verification codes requested. Please wait ${otpResult.retryAfterSeconds} seconds before requesting another code.`,
          },
          { status: 403 }
        );
      }

      return NextResponse.json(
        {
          error: "Please verify your email before logging in, but we could not send a verification code right now.",
          requiresEmailVerification: true,
          email: user.email,
          emailSent: false,
          message: "We could not send a verification code right now. Please try resending on the verification page.",
        },
        { status: 403 }
      );
    }

    const token = signToken({
      id: user.id,
      userId: user.id,
      email: user.email,
      sessionVersion: user.sessionVersion,
    });
    const response = NextResponse.json({ id: user.id, name: user.name, role: user.role }, { status: 200 });
    response.cookies.set(AUTH_COOKIE, token, AUTH_COOKIE_OPTIONS);
    return response;
  } catch (error) {
    // Keep the client response safe, but preserve enough detail to diagnose
    // database, Prisma, bcrypt, or JWT configuration failures in development.
    const message = error instanceof Error ? error.message : "Unknown error";
    const code = typeof error === "object" && error ? error.code : undefined;
    console.error("LOGIN API ERROR", {
      code,
      message,
      stack: process.env.NODE_ENV === "development" && error instanceof Error ? error.stack : undefined,
    });
    const unavailable =
      code === "P1001" ||
      code === "P1002" ||
      code === "P1008" ||
      /JWT_SECRET must be set|database|connect/i.test(message);
    return NextResponse.json(
      {
        error: unavailable
          ? "Login service is temporarily unavailable. Please try again."
          : "Unable to complete login. Please try again.",
      },
      { status: unavailable ? 503 : 500 }
    );
  }
}
