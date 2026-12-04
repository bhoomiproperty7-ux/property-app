import { prisma, withDbRetry } from "@/lib/prisma";
import { requireAdmin } from "@/lib/serverAuth";
import { adminJson, getCachedAdminData, setCachedAdminData } from "@/lib/adminCache";

export async function GET(req) {
  try {
    const auth = await requireAdmin();
    if (!auth.user) return adminJson({ error: auth.error }, { status: auth.status });

    const url = new URL(req.url);
    const seenUsersParam = url.searchParams.get("seenUsersAt");
    const seenInquiriesParam = url.searchParams.get("seenInquiriesAt");
    const seenUsersDate = seenUsersParam ? new Date(seenUsersParam) : null;
    const seenInquiriesDate = seenInquiriesParam ? new Date(seenInquiriesParam) : null;
    const validSeenUsers =
      seenUsersDate && !Number.isNaN(seenUsersDate.getTime()) ? seenUsersDate : new Date(0);
    const validSeenInquiries =
      seenInquiriesDate && !Number.isNaN(seenInquiriesDate.getTime()) ? seenInquiriesDate : new Date(0);

    const cacheKey = `dashboard:${validSeenUsers.toISOString()}:${validSeenInquiries.toISOString()}`;
    const cached = getCachedAdminData(auth.user, cacheKey);
    if (cached) {
      return adminJson(cached);
    }

    // Single-pass SQL query for dashboard summary + recent users + recent listings + audits (1 DB RTT)
    const rows = await withDbRetry(() =>
      prisma.$queryRaw`
        WITH recent_users AS (
          SELECT "id", "name", "email", "phone", "verificationStatus"::text AS "verificationStatus", "verified", "createdAt"
          FROM "User"
          ORDER BY "createdAt" DESC
          LIMIT 8
        ),
        recent_listings AS (
          SELECT
            l."id",
            l."title",
            l."area",
            l."city",
            l."price"::text AS "price",
            l."status"::text AS "status",
            l."createdAt",
            u."id" AS "ownerId",
            u."name" AS "ownerName",
            (SELECT p."url" FROM "Photo" p WHERE p."listingId" = l."id" LIMIT 1) AS "coverUrl"
          FROM "Listing" l
          LEFT JOIN "User" u ON u."id" = l."ownerId"
          ORDER BY l."createdAt" DESC
          LIMIT 8
        ),
        recent_audits AS (
          SELECT
            a."id",
            a."action",
            a."createdAt",
            u."name" AS "adminName"
          FROM "AdminAudit" a
          LEFT JOIN "User" u ON u."id" = a."adminId"
          ORDER BY a."createdAt" DESC
          LIMIT 10
        )
        SELECT
          (SELECT count(*)::int FROM "User") AS "totalUsers",
          (SELECT count(*)::int FROM "User" WHERE "createdAt" > ${validSeenUsers}) AS "newUsers",
          (SELECT count(*)::int FROM "Listing") AS "totalListings",
          (SELECT count(*)::int FROM "UserDocument") AS "totalDocuments",
          (SELECT count(*)::int FROM "DeletedUser") AS "deletedUsers",
          (SELECT count(*)::int FROM "Inquiry") AS "totalInquiries",
          (SELECT count(*)::int FROM "Inquiry" WHERE "createdAt" > ${validSeenInquiries}) AS "newInquiries",
          (SELECT json_object_agg(k, c) FROM (SELECT "verificationStatus"::text AS k, count(*)::int AS c FROM "User" GROUP BY 1) u) AS "userGroups",
          (SELECT json_object_agg(k, c) FROM (SELECT "verificationStatus"::text AS k, count(*)::int AS c FROM "UserDocument" GROUP BY 1) d) AS "docGroups",
          (SELECT json_object_agg(k, c) FROM (SELECT "status"::text AS k, count(*)::int AS c FROM "Listing" GROUP BY 1) l) AS "listingGroups",
          COALESCE((SELECT json_agg(recent_users ORDER BY recent_users."createdAt" DESC) FROM recent_users), '[]'::json) AS "recentUsers",
          COALESCE((SELECT json_agg(recent_listings ORDER BY recent_listings."createdAt" DESC) FROM recent_listings), '[]'::json) AS "recentListings",
          COALESCE((SELECT json_agg(recent_audits ORDER BY recent_audits."createdAt" DESC) FROM recent_audits), '[]'::json) AS "recentAudits"
      `,
    );

    const summary = rows?.[0] || {};
    const users = summary.userGroups || {};
    const documents = summary.docGroups || {};
    const properties = summary.listingGroups || {};

    const recentUsers = Array.isArray(summary.recentUsers) ? summary.recentUsers : [];
    const recentListings = (Array.isArray(summary.recentListings) ? summary.recentListings : []).map((l) => ({
      id: l.id,
      title: l.title,
      area: l.area,
      city: l.city,
      price: l.price,
      status: l.status,
      createdAt: l.createdAt,
      owner: l.ownerId ? { id: l.ownerId, name: l.ownerName } : null,
      photos: l.coverUrl ? [{ url: l.coverUrl }] : [],
    }));
    const audits = (Array.isArray(summary.recentAudits) ? summary.recentAudits : []).map((a) => ({
      id: a.id,
      action: a.action,
      createdAt: a.createdAt,
      admin: { name: a.adminName || "Admin" },
    }));

    const payload = {
      role: auth.user.role,
      user: {
        id: auth.user.id,
        name: auth.user.name,
        email: auth.user.email,
        role: auth.user.role,
      },
      stats: {
        totalUsers: summary.totalUsers || 0,
        newUsers: summary.newUsers || 0,
        deletedUsers: summary.deletedUsers || 0,
        pendingUsers: users.PENDING || 0,
        activeUsers: users.ACTIVE || 0,
        rejectedUsers: users.REJECTED || 0,
        totalDocuments: summary.totalDocuments || 0,
        pendingDocuments: documents.PENDING || 0,
        verifiedDocuments: documents.VERIFIED || 0,
        rejectedDocuments: documents.REJECTED || 0,
        totalListings: summary.totalListings || 0,
        pendingListings: properties.PENDING || 0,
        approvedListings: properties.APPROVED || 0,
        activeListings: properties.ACTIVE || 0,
        rejectedListings: properties.REJECTED || 0,
        totalInquiries: summary.totalInquiries || 0,
        newInquiries: summary.newInquiries || 0,
      },
      recentUsers,
      recentListings,
      audits,
    };

    setCachedAdminData(auth.user, cacheKey, payload, 15_000);
    return adminJson(payload);
  } catch (error) {
    console.error("ADMIN DASHBOARD ERROR:", error);
    return adminJson(
      { error: error?.message || "Failed to load admin dashboard" },
      { status: 500 },
    );
  }
}
