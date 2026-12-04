import { NextResponse } from "next/server";
import { prisma, withDbRetry } from "@/lib/prisma";
import { isScopedAreaAdmin, requireAdmin } from "@/lib/serverAuth";
import { adminJson, getCachedAdminData, setCachedAdminData } from "@/lib/adminCache";

export async function GET(req) {
  try {
    const auth = await requireAdmin();
    if (!auth.user) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const url = new URL(req.url);
    const seenUsersParam = url.searchParams.get("seenUsersAt");
    const seenInquiriesParam = url.searchParams.get("seenInquiriesAt");
    const seenUsersAt = seenUsersParam ? new Date(seenUsersParam) : null;
    const seenInquiriesAt = seenInquiriesParam ? new Date(seenInquiriesParam) : null;
    const validSeenUsers = seenUsersAt && !Number.isNaN(seenUsersAt.getTime()) ? seenUsersAt : new Date(0);
    const validSeenInquiries = seenInquiriesAt && !Number.isNaN(seenInquiriesAt.getTime()) ? seenInquiriesAt : new Date(0);

    const scopeKey = `counts:${validSeenUsers.toISOString()}:${validSeenInquiries.toISOString()}`;
    const cached = getCachedAdminData(auth.user, scopeKey);
    if (cached) {
      return adminJson(cached);
    }

    const areaFilter = isScopedAreaAdmin(auth.user) ? auth.user.adminArea.trim() : null;

    const rows = await withDbRetry(() =>
      prisma.$queryRaw`
        SELECT
          (SELECT count(*)::int FROM "User" WHERE "createdAt" > ${validSeenUsers}) AS "newUsers",
          (SELECT count(*)::int FROM "Inquiry" WHERE "createdAt" > ${validSeenInquiries}) AS "newInquiries",
          (SELECT count(*)::int FROM "DeletedUser") AS "deletedUsers",
          (
            SELECT count(*)::int
            FROM "Listing"
            WHERE "status" = 'PENDING'
              AND (${areaFilter}::text IS NULL OR "city" = ${areaFilter})
          ) AS "pendingListings"
      `,
    );

    const counts = rows?.[0] || {
      newUsers: 0,
      newInquiries: 0,
      deletedUsers: 0,
      pendingListings: 0,
    };

    const payload = {
      role: auth.user.role,
      counts,
    };
    setCachedAdminData(auth.user, scopeKey, payload, 15_000);
    return adminJson(payload);
  } catch (error) {
    console.error("ADMIN COUNTS ERROR:", error);
    return NextResponse.json({ error: "Failed to fetch admin counts" }, { status: 500 });
  }
}
