import { NextResponse } from "next/server";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { normalizeCityName } from "@/constants/cities";
import { LISTING_CARD_SELECT } from "@/lib/getListings";
import { serializeForClient } from "@/lib/formatters";

const PUBLIC_CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
};

const sortTypePriority = (list) =>
  [...list].sort((a, b) => {
    const order = (t) => (t === "HOUSE" ? 1 : t === "PLOT" ? 2 : 3);
    const diff = order(a.propertyType) - order(b.propertyType);
    if (diff !== 0) return diff;
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  });

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const rawCity = searchParams.get("city")?.trim() || "";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "24", 10) || 24));
    const offset = (page - 1) * limit;

    const payload = await unstable_cache(
      async () => {
        const where = {
          status: { in: ["APPROVED", "ACTIVE"] },
        };

        if (rawCity) {
          const normalized = normalizeCityName(rawCity) || rawCity;
          where.city = {
            equals: normalized,
            mode: "insensitive",
          };
        }

        const [total, properties] = await Promise.all([
          prisma.listing.count({ where }),
          prisma.listing.findMany({
            where,
            select: LISTING_CARD_SELECT,
            orderBy: { createdAt: "desc" },
            skip: offset,
            take: limit,
          }),
        ]);

        return {
          properties: sortTypePriority(serializeForClient(properties)),
          city: rawCity || null,
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit) || 1,
        };
      },
      ["api-properties-v2", rawCity.toLowerCase(), String(page), String(limit)],
      { tags: ["listings"], revalidate: 60 },
    )();

    return NextResponse.json(payload, { headers: PUBLIC_CACHE_HEADERS });
  } catch (error) {
    console.error("GET /api/properties error:", error);
    return NextResponse.json(
      { error: "Failed to fetch properties by city." },
      { status: 500 },
    );
  }
}
