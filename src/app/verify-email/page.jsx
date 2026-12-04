"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Clock, Loader2, Mail } from "lucide-react";

function getInitialState(searchParams) {
  const sent = searchParams.get("sent");
  const cooldownRaw = Number(searchParams.get("cooldown") || 0);
  const cooldown = Number.isFinite(cooldownRaw) && cooldownRaw > 0 ? Math.ceil(cooldownRaw) : 0;

  if (sent === "1") {
    return {
      notice: "We sent a six-digit verification code to your email.",
      info: "",
      error: "",
      cooldown: cooldown || 60,
    };
  }
  if (sent === "0") {
    return {
      notice: "",
      info: "",
      error: "We could not send the verification code. Click \"Resend verification code\" below to try again.",
      cooldown: 0,
    };
  }
  if (sent === "cooldown") {
    return {
      notice: "",
      info: "A verification code was recently sent to your email. Please check your inbox or wait for the timer before requesting another code.",
      error: "",
      cooldown,
    };
  }
  if (sent === "ratelimited") {
    return {
      notice: "",
      info: "",
      error: cooldown
        ? `Too many verification code requests. Please wait ${cooldown} seconds before requesting another code.`
        : "Too many verification code requests. Please wait before requesting another code.",
      cooldown,
    };
  }
  return {
    notice: "",
    info: "",
    error: "",
    cooldown: 0,
  };
}

function VerifyEmailForm({ searchParams }) {
  const router = useRouter();
  const initial = getInitialState(searchParams);

  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [otp, setOtp] = useState("");
  const [notice, setNotice] = useState(initial.notice);
  const [info, setInfo] = useState(initial.info);
  const [error, setError] = useState(initial.error);
  const [cooldownSeconds, setCooldownSeconds] = useState(initial.cooldown);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (cooldownSeconds <= 0) return undefined;
    const timer = setInterval(() => {
      setCooldownSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  async function verify(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setInfo("");
    setNotice("");
    try {
      const response = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), otp }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (data.alreadyVerified) {
          setNotice("This email address is already verified—redirecting to login.");
          setTimeout(() => router.replace("/login"), 900);
          return;
        }
        throw new Error(data.error || "Verification failed.");
      }
      setNotice(data.message || "Email verified successfully—redirecting to login.");
      setTimeout(() => router.replace("/login"), 900);
    } catch (reason) {
      setNotice("");
      setError(reason.message || "Verification failed.");
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    if (resending || cooldownSeconds > 0 || !email.trim()) return;
    setResending(true);
    setError("");
    setInfo("");
    setNotice("");
    try {
      const response = await fetch("/api/auth/resend-email-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await response.json().catch(() => ({}));
      if (data.retryAfterSeconds) {
        setCooldownSeconds(Math.ceil(Number(data.retryAfterSeconds)));
      }
      if (!response.ok || data.emailSent !== true) {
        if (data.alreadyVerified) {
          setNotice("This email address is already verified—redirecting to login.");
          setTimeout(() => router.replace("/login"), 900);
          return;
        }
        throw new Error(data.error || "Could not resend the code.");
      }
      setNotice(data.message || "A new verification code has been sent to your email.");
      setCooldownSeconds(Number(data.cooldownSeconds) || 60);
      setOtp("");
    } catch (reason) {
      setNotice("");
      setError(reason.message || "Could not resend the code.");
    } finally {
      setResending(false);
    }
  }

  return (
    <main className="login-page-shell">
      <section suppressHydrationWarning className="mx-auto my-10 w-full max-w-md rounded-3xl bg-white p-7 shadow-xl sm:p-9">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-[#c41920]">
          <Mail size={24} />
        </div>
        <h1 className="font-display text-3xl text-ink">Verify your email</h1>
        <p className="mt-2 text-sm leading-6 text-ink-soft">
          Enter the six-digit verification code for your account. Codes expire after 10 minutes.
        </p>
        {notice && (
          <p className="mt-5 flex gap-2 rounded-xl bg-green-50 p-3 text-sm text-green-800" role="status">
            <CheckCircle2 className="mt-0.5 shrink-0" size={16} />
            <span>{notice}</span>
          </p>
        )}
        {info && (
          <p className="mt-5 flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800" role="status">
            <Clock className="mt-0.5 shrink-0 text-amber-600" size={16} />
            <span>{info}</span>
          </p>
        )}
        {error && (
          <p className="mt-5 flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
            <AlertCircle className="mt-0.5 shrink-0 text-red-600" size={16} />
            <span>{error}</span>
          </p>
        )}
        <form className="mt-6 space-y-4" onSubmit={verify}>
          <label className="login-label block">
            Email address
            <input
              className="login-input mt-2 !px-4"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </label>
          <label className="login-label block">
            Verification code
            <input
              className="login-input mt-2 !px-4 text-center text-lg tracking-[0.45em]"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="••••••"
              value={otp}
              onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
              required
            />
          </label>
          <button className="login-submit-btn w-full" disabled={loading}>
            {loading ? <Loader2 className="animate-spin" size={18} /> : "Verify email"}
          </button>
        </form>
        <button
          className="mt-5 w-full text-sm font-semibold text-[#c41920] disabled:opacity-60"
          type="button"
          onClick={resend}
          disabled={resending || !email.trim() || cooldownSeconds > 0}
        >
          {resending
            ? "Sending code…"
            : cooldownSeconds > 0
            ? `Resend verification code (${cooldownSeconds}s)`
            : "Resend verification code"}
        </button>
        <p className="mt-6 text-center text-sm text-ink-soft">
          Used another email?{" "}
          <Link href="/signup" className="font-semibold text-[#c41920]">
            Create an account
          </Link>
        </p>
      </section>
    </main>
  );
}

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  return <VerifyEmailForm key={searchParams.toString()} searchParams={searchParams} />;
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<main className="login-page-shell" />}>
      <VerifyEmailContent />
    </Suspense>
  );
}
