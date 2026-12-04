import { prisma, withDbRetry } from "@/lib/prisma";
import { requireAdmin } from "@/lib/serverAuth";
import { adminJson } from "@/lib/adminCache";

export async function GET(req) {
  const auth = await requireAdmin();
  if (!auth.user) return adminJson({ error: auth.error }, { status: auth.status });

  const sp = new URL(req.url).searchParams;
  const rawStatus = sp.get("status");
  const statusFilter = rawStatus && rawStatus !== "ALL" ? rawStatus : null;
  const query = sp.get("q")?.trim();
  const likePattern = query ? `%${query}%` : null;
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const limit = Math.min(50, Math.max(10, Number(sp.get("limit")) || 20));
  const skip = (page - 1) * limit;

  const resultRows = await withDbRetry(() =>
    prisma.$queryRaw`
      WITH filtered AS (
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
          u."email" AS "ownerEmail"
        FROM "Listing" l
        LEFT JOIN "User" u ON u."id" = l."ownerId"
        WHERE (${statusFilter}::text IS NULL OR l."status"::text = ${statusFilter})
          AND (
            ${likePattern}::text IS NULL
            OR l."title" ILIKE ${likePattern}
            OR l."city" ILIKE ${likePattern}
            OR l."area" ILIKE ${likePattern}
            OR COALESCE(u."name", '') ILIKE ${likePattern}
            OR COALESCE(u."email", '') ILIKE ${likePattern}
          )
      ),
      page_rows AS (
        SELECT
          f."id",
          f."title",
          f."area",
          f."city",
          f."price",
          f."status",
          f."createdAt",
          f."ownerId",
          f."ownerName",
          f."ownerEmail",
          (SELECT p."url" FROM "Photo" p WHERE p."listingId" = f."id" LIMIT 1) AS "coverUrl"
        FROM filtered f
        ORDER BY f."createdAt" DESC
        LIMIT ${limit} OFFSET ${skip}
      ),
      status_counts AS (
        SELECT "status"::text AS "status", COUNT(*)::int AS "cnt"
        FROM "Listing"
        GROUP BY "status"
      )
      SELECT
        COALESCE(
          (SELECT json_agg(page_rows ORDER BY page_rows."createdAt" DESC) FROM page_rows),
          '[]'::json
        ) AS "rows",
        (SELECT COUNT(*)::int FROM filtered) AS "total",
        COALESCE((SELECT json_object_agg("status", "cnt") FROM status_counts), '{}'::json) AS "counts"
    `,
  );

  const row = resultRows?.[0] || {};
  const rawRows = Array.isArray(row.rows) ? row.rows : [];
  const listings = rawRows.map((item) => ({
    id: item.id,
    title: item.title,
    area: item.area,
    city: item.city,
    price: item.price,
    status: item.status,
    createdAt: item.createdAt,
    owner: item.ownerId ? { id: item.ownerId, name: item.ownerName, email: item.ownerEmail } : null,
    photos: item.coverUrl ? [{ url: item.coverUrl }] : [],
  }));
  const total = Number(row.total || 0);

  return adminJson({
    listings,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    counts: row.counts || {},
  });
}
