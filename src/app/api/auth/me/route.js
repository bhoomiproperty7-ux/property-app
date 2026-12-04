import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AUTH_COOKIE, verifyToken } from "@/lib/auth";

export async function GET(req) {
  const headers = {
    "Cache-Control": "private, no-store, no-cache, must-revalidate",
  };

  try {
    const token = (await cookies()).get(AUTH_COOKIE)?.value;
    const payload = token && verifyToken(token);
    if (!payload?.id) {
      return NextResponse.json({ user: null, savedIds: [] }, { headers });
    }

    const includeSaved = new URL(req.url).searchParams.get("includeSaved") === "1";

    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        adminArea: true,
        preferredCity: true,
        preferredLocation: true,
        verificationStatus: true,
        verified: true,
        sessionVersion: true,
        ...(includeSaved
          ? { savedListings: { select: { listingId: true } } }
          : {}),
      },
    });

    if (
      !user ||
      (typeof payload.sessionVersion === "number" && user.sessionVersion !== payload.sessionVersion)
    ) {
      return NextResponse.json({ user: null, savedIds: [] }, { headers });
    }

    const { savedListings, sessionVersion: _sessionVersion, ...safeUser } = user;
    const savedIds = Array.isArray(savedListings)
      ? savedListings.map((item) => item.listingId)
      : [];

    return NextResponse.json({ user: safeUser, savedIds }, { headers });
  } catch {
    return NextResponse.json({ user: null, savedIds: [] }, { headers });
  }
}
