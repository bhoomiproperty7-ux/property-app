import { cache } from "react";
import { unstable_cache } from "next/cache";
import { prisma } from "./prisma.js";
import { serializeForClient } from "./formatters.js";

export const DETAIL_LISTING_SELECT = {
  id: true,
  title: true,
  purpose: true,
  propertyType: true,
  postedBy: true,
  status: true,
  city: true,
  area: true,
  price: true,
  sizeValue: true,
  sizeUnit: true,
  plotLength: true,
  plotWidth: true,
  facing: true,
  bedrooms: true,
  bathrooms: true,
  floorNumber: true,
  totalFloors: true,
  furnishing: true,
  propertyAgeYears: true,
  possession: true,
  ownershipType: true,
  reraNumber: true,
  authorityApproved: true,
  amenities: true,
  roadWidthFt: true,
  isCornerPlot: true,
  nearbyLandmark: true,
  negotiable: true,
  loanAvailable: true,
  description: true,
  createdAt: true,
  updatedAt: true,
  ownerId: true,
  photos: {
    select: { id: true, url: true },
  },
  owner: {
    select: {
      name: true,
      role: true,
      brokerAgency: true,
      verified: true,
    },
  },
};

export const LISTING_CARD_SELECT = {
  id: true,
  title: true,
  purpose: true,
  propertyType: true,
  postedBy: true,
  status: true,
  city: true,
  area: true,
  price: true,
  sizeValue: true,
  sizeUnit: true,
  roadWidthFt: true,
  facing: true,
  bedrooms: true,
  possession: true,
  reraNumber: true,
  createdAt: true,
  photos: {
    take: 1,
    select: { id: true, url: true },
  },
  _count: {
    select: { photos: true },
  },
  owner: {
    select: { verified: true },
  },
};

export async function getApprovedListings(where = {}, options = {}) {
  if (!process.env.DATABASE_URL) {
    return { listings: [], total: 0, demo: true };
  }

  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(48, Math.max(1, Number(options.limit) || 24));
  const cacheKey = JSON.stringify({ where, page, limit });

  return unstable_cache(
    async () => {
      const fullWhere = { status: { in: ["APPROVED", "ACTIVE"] }, ...where };
      const [total, listings] = await Promise.all([
        prisma.listing.count({ where: fullWhere }),
        prisma.listing.findMany({
          where: fullWhere,
          select: LISTING_CARD_SELECT,
          orderBy: { createdAt: "desc" },
          skip: (page - 1) * limit,
          take: limit,
        }),
      ]);
      return { listings: serializeForClient(listings), total, page, limit, demo: false };
    },
    ["approved-listings-v2", cacheKey],
    { tags: ["listings"], revalidate: 60 },
  )();
}

export const getRecommendedListings = unstable_cache(
  async () => {
    if (!process.env.DATABASE_URL) {
      return { listings: [], demo: true };
    }

    const [sections, adminPostedListings] = await Promise.all([
      prisma.homepageSection
        .findMany({
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
          include: {
            items: {
              orderBy: { sortOrder: "asc" },
              include: {
                listing: {
                  select: LISTING_CARD_SELECT,
                },
              },
            },
          },
        })
        .catch((e) => {
          console.warn("Could not query homepage recommendation sections:", e.message);
          return [];
        }),
      prisma.listing
        .findMany({
          where: {
            status: { in: ["APPROVED", "ACTIVE"] },
            OR: [
              { owner: { role: { in: ["AREA_ADMIN", "SUPER_ADMIN"] } } },
              { postedBy: { in: ["AREA_ADMIN", "SUPER_ADMIN"] } },
            ],
          },
          select: LISTING_CARD_SELECT,
          orderBy: { createdAt: "desc" },
          take: 24,
        })
        .catch((e) => {
          console.warn("Could not query admin posted listings:", e.message);
          return [];
        }),
    ]);

    const curatedListings = [];
    for (const sec of sections) {
      for (const item of sec.items || []) {
        if (item.listing && ["APPROVED", "ACTIVE"].includes(item.listing.status)) {
          curatedListings.push(item.listing);
        }
      }
    }

    const seen = new Set();
    const combined = [];
    for (const l of [...curatedListings, ...adminPostedListings]) {
      if (l && l.id && !seen.has(l.id)) {
        seen.add(l.id);
        combined.push(l);
      }
    }

    combined.sort((a, b) => {
      const order = (t) => (t === "HOUSE" ? 1 : t === "PLOT" ? 2 : 3);
      return order(a.propertyType) - order(b.propertyType);
    });

    return { listings: serializeForClient(combined), demo: false };
  },
  ["recommended-listings-v2"],
  { tags: ["listings", "homepage"], revalidate: 60 },
);

export const getApprovedCities = unstable_cache(
  async () => {
    if (!process.env.DATABASE_URL) return [];
    try {
      const rows = await prisma.listing.findMany({
        where: {
          status: { in: ["APPROVED", "ACTIVE"] },
          city: { not: "" },
        },
        distinct: ["city"],
        select: { city: true },
      });

      const seen = new Map();
      for (const row of rows) {
        const raw = row.city;
        if (!raw) continue;
        const trimmed = raw.trim();
        if (!trimmed) continue;
        const key = trimmed.toLowerCase();
        if (!seen.has(key)) seen.set(key, trimmed);
      }

      return [...seen.values()].sort((a, b) =>
        a.localeCompare(b, ["hi", "en"], { sensitivity: "base" }),
      );
    } catch (err) {
      console.warn("getApprovedCities error:", err?.message);
      return [];
    }
  },
  ["approved-cities-v2"],
  { tags: ["listings"], revalidate: 60 },
);

export async function getAllApprovedListings(where = {}, options = {}) {
  if (!process.env.DATABASE_URL) {
    return { listings: [], total: 0, demo: true };
  }

  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(48, Math.max(1, Number(options.limit) || 24));
  const cacheKey = JSON.stringify({ where, page, limit });

  return unstable_cache(
    async () => {
      const fullWhere = { ...where, status: { in: ["APPROVED", "ACTIVE"] } };
      const [total, listings] = await Promise.all([
        prisma.listing.count({ where: fullWhere }),
        prisma.listing.findMany({
          where: fullWhere,
          select: LISTING_CARD_SELECT,
          orderBy: { createdAt: "desc" },
          skip: (page - 1) * limit,
          take: limit,
        }),
      ]);
      return { listings: serializeForClient(listings), total, page, limit, demo: false };
    },
    ["all-approved-listings-v2", cacheKey],
    { tags: ["listings"], revalidate: 60 },
  )();
}

export const getRotatingSectionsData = unstable_cache(
  async () => {
    if (!process.env.DATABASE_URL) {
      return { trending: {}, newLaunch: {}, branded: {}, luxury: {} };
    }

    try {
      const listings = await prisma.listing.findMany({
        where: { status: { in: ["APPROVED", "ACTIVE"] } },
        select: {
          ...LISTING_CARD_SELECT,
          categories: { select: { category: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 48,
      });

      const serialized = serializeForClient(listings);
      const trending = {};
      const newLaunch = {};
      const branded = {};
      const luxury = {};

      for (const item of serialized) {
        const city = item.city?.trim();
        if (!city) continue;

        if (!trending[city]) trending[city] = [];
        trending[city].push(item);

        if (!newLaunch[city]) newLaunch[city] = [];
        newLaunch[city].push(item);

        if (item.categories?.some((c) => c.category === "BRANDED")) {
          if (!branded[city]) branded[city] = [];
          branded[city].push(item);
        }

        if (item.categories?.some((c) => c.category === "LUXURY")) {
          if (!luxury[city]) luxury[city] = [];
          luxury[city].push(item);
        }
      }

      if (Object.keys(branded).length === 0) Object.assign(branded, trending);
      if (Object.keys(luxury).length === 0) Object.assign(luxury, trending);

      return { trending, newLaunch, branded, luxury };
    } catch (e) {
      console.warn("Could not query rotating sections data:", e.message);
      return { trending: {}, newLaunch: {}, branded: {}, luxury: {} };
    }
  },
  ["rotating-sections-v2"],
  { tags: ["listings", "homepage"], revalidate: 60 },
);

export async function getCachedApprovedListingById(id) {
  if (!process.env.DATABASE_URL || !id) return null;
  return unstable_cache(
    async () => {
      const listing = await prisma.listing.findFirst({
        where: { id, status: { in: ["APPROVED", "ACTIVE"] } },
        select: DETAIL_LISTING_SELECT,
      });
      return listing ? serializeForClient(listing) : null;
    },
    ["public-listing-detail-v2", id],
    { tags: ["listings", `listing-${id}`], revalidate: 60 },
  )();
}

export const getCachedListingDetail = cache(async (id) =>
  getCachedApprovedListingById(id),
);

export const getPrivateListingForPreview = cache(async (id) => {
  if (!process.env.DATABASE_URL || !id) return null;
  const listing = await prisma.listing.findUnique({
    where: { id },
    select: {
      ...DETAIL_LISTING_SELECT,
      rejectionReason: true,
    },
  });
  return listing ? serializeForClient(listing) : null;
});

export const getTopApprovedListingIds = unstable_cache(
  async (limit = 24) => {
    if (!process.env.DATABASE_URL) return [];
    try {
      const rows = await prisma.listing.findMany({
        where: { status: { in: ["APPROVED", "ACTIVE"] } },
        select: { id: true },
        orderBy: { createdAt: "desc" },
        take: limit,
      });
      return rows.map((row) => row.id);
    } catch {
      return [];
    }
  },
  ["top-approved-listing-ids-v1"],
  { tags: ["listings"], revalidate: 60 },
);

async function getCachedRelatedPool(city, propertyType, purpose) {
  if (!process.env.DATABASE_URL) return [];
  const keyCity = city || "";
  const keyType = propertyType || "";
  const keyPurpose = purpose || "";

  return unstable_cache(
    async () => {
      const baseWhere = { status: { in: ["APPROVED", "ACTIVE"] } };
      const [cityMatches, fallbackMatches] = await Promise.all([
        keyCity
          ? prisma.listing.findMany({
              where: { ...baseWhere, city: keyCity },
              select: LISTING_CARD_SELECT,
              orderBy: { createdAt: "desc" },
              take: 8,
            })
          : Promise.resolve([]),
        prisma.listing.findMany({
          where: {
            ...baseWhere,
            ...(keyType || keyPurpose
              ? {
                  OR: [
                    { ...(keyType ? { propertyType: keyType } : {}), ...(keyPurpose ? { purpose: keyPurpose } : {}) },
                    ...(keyCity ? [{ city: { not: keyCity } }] : []),
                  ],
                }
              : {}),
          },
          select: LISTING_CARD_SELECT,
          orderBy: { createdAt: "desc" },
          take: 8,
        }),
      ]);

      const combined = [...cityMatches, ...fallbackMatches];
      combined.sort((a, b) => {
        const score = (x) =>
          (x.city === keyCity ? 4 : 0) +
          (x.propertyType === keyType ? 2 : 0) +
          (x.purpose === keyPurpose ? 1 : 0);
        return score(b) - score(a);
      });

      return serializeForClient(
        Array.from(new Map(combined.map((item) => [item.id, item])).values()).slice(0, 8),
      );
    },
    ["related-listings-pool-v2", keyCity, keyType, keyPurpose],
    { tags: ["listings"], revalidate: 60 },
  )();
}

export async function getCachedRelatedListings(listingId, { city, propertyType, purpose }) {
  if (!process.env.DATABASE_URL || !listingId) return [];
  const pool = await getCachedRelatedPool(city, propertyType, purpose);
  return pool.filter((item) => item.id !== listingId).slice(0, 4);
}

export async function getPendingCategoryCount(categoryValue) {
  if (!process.env.DATABASE_URL || !categoryValue) return 0;
  return unstable_cache(
    async () =>
      prisma.listing
        .count({
          where: {
            status: "PENDING",
            categories: { some: { category: categoryValue } },
          },
        })
        .catch(() => 0),
    ["pending-category-count-v1", categoryValue],
    { tags: ["listings"], revalidate: 60 },
  )();
}
