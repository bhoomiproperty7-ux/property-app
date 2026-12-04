import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import crypto from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const body = await req.json().catch(() => null);
    const rawToken = typeof body?.token === "string" ? body.token.trim() : "";
    const newPassword = typeof body?.password === "string" ? body.password : "";

    if (!rawToken || !newPassword) {
      return NextResponse.json({ error: "Token and new password are required." }, { status: 400 });
    }
    if (newPassword.length < 6 || newPassword.length > 128) {
      return NextResponse.json({ error: "Password must be 6–128 characters." }, { status: 400 });
    }

    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const now = new Date();
    const passwordHash = await hashPassword(newPassword);

    // Atomically consume the reset token, update password, and revoke existing sessions
    const consumed = await prisma.$transaction(async (tx) => {
      const resetRecord = await tx.passwordResetToken.findFirst({
        where: {
          tokenHash,
          expiresAt: { gt: now },
          usedAt: null,
        },
        select: { id: true, userId: true },
      });

      if (!resetRecord) return false;

      const updatedToken = await tx.passwordResetToken.updateMany({
        where: {
          id: resetRecord.id,
          usedAt: null,
          expiresAt: { gt: now },
        },
        data: { usedAt: now },
      });

      if (updatedToken.count !== 1) return false;

      await tx.user.update({
        where: { id: resetRecord.userId },
        data: {
          passwordHash,
          sessionVersion: { increment: 1 },
        },
      });

      return true;
    });

    if (!consumed) {
      return NextResponse.json(
        { error: "This reset link is invalid or has expired. Please request a new one." },
        { status: 400 }
      );
    }

    return NextResponse.json({ message: "Password reset successfully. You can now log in." });
  } catch (error) {
    console.error("RESET PASSWORD ERROR:", error);
    return NextResponse.json(
      { error: "Unable to reset password. Please try again." },
      { status: 500 }
    );
  }
}
