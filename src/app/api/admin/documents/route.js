import { prisma, withDbRetry } from "@/lib/prisma";
import { requireAdmin } from "@/lib/serverAuth";
import { adminJson } from "@/lib/adminCache";

export async function GET(req) {
  const auth = await requireAdmin();
  if (!auth.user) return adminJson({ error: auth.error }, { status: auth.status });

  const sp = new URL(req.url).searchParams;
  const rawStatus = sp.get("status");
  const statusFilter = rawStatus && ["PENDING", "VERIFIED", "REJECTED"].includes(rawStatus) ? rawStatus : null;
  const userIdFilter = sp.get("userId")?.trim() || null;
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const limit = Math.min(50, Math.max(10, Number(sp.get("limit")) || 25));
  const skip = (page - 1) * limit;

  const resultRows = await withDbRetry(() =>
    prisma.$queryRaw`
      WITH base AS (
        SELECT
          d."id",
          d."userId",
          d."documentType"::text AS "documentType",
          d."originalName",
          d."cloudinaryUrl",
          d."fileType",
          d."verificationStatus"::text AS "verificationStatus",
          d."rejectionReason",
          d."uploadedAt",
          u."name" AS "userName",
          u."email" AS "userEmail",
          u."phone" AS "userPhone",
          u."verificationStatus"::text AS "userVerificationStatus"
        FROM "UserDocument" d
        LEFT JOIN "User" u ON u."id" = d."userId"
        WHERE (${userIdFilter}::text IS NULL OR d."userId" = ${userIdFilter})
      ),
      filtered AS (
        SELECT *
        FROM base
        WHERE (${statusFilter}::text IS NULL OR "verificationStatus" = ${statusFilter})
      ),
      page_rows AS (
        SELECT *
        FROM filtered
        ORDER BY "uploadedAt" DESC
        LIMIT ${limit} OFFSET ${skip}
      ),
      status_counts AS (
        SELECT "verificationStatus" AS "status", COUNT(*)::int AS "cnt"
        FROM base
        GROUP BY "verificationStatus"
      )
      SELECT
        COALESCE(
          (SELECT json_agg(page_rows ORDER BY page_rows."uploadedAt" DESC) FROM page_rows),
          '[]'::json
        ) AS "rows",
        (SELECT COUNT(*)::int FROM filtered) AS "total",
        COALESCE((SELECT json_object_agg("status", "cnt") FROM status_counts), '{}'::json) AS "counts"
    `,
  );

  const row = resultRows?.[0] || {};
  const rawRows = Array.isArray(row.rows) ? row.rows : [];
  const documents = rawRows.map((item) => ({
    id: item.id,
    userId: item.userId,
    documentType: item.documentType,
    originalName: item.originalName,
    cloudinaryUrl: item.cloudinaryUrl,
    fileType: item.fileType,
    verificationStatus: item.verificationStatus,
    rejectionReason: item.rejectionReason,
    uploadedAt: item.uploadedAt,
    user: item.userId
      ? {
          id: item.userId,
          name: item.userName,
          email: item.userEmail,
          phone: item.userPhone,
          verificationStatus: item.userVerificationStatus,
        }
      : null,
  }));

  const statusCounts = row.counts || {};
  const allCount =
    Number(statusCounts.PENDING || 0) +
    Number(statusCounts.VERIFIED || 0) +
    Number(statusCounts.REJECTED || 0);
  const total = Number(row.total || 0);

  return adminJson({
    documents,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    counts: {
      ALL: allCount,
      PENDING: Number(statusCounts.PENDING || 0),
      VERIFIED: Number(statusCounts.VERIFIED || 0),
      REJECTED: Number(statusCounts.REJECTED || 0),
    },
  });
}
