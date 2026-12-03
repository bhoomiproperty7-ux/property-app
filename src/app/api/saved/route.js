import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/serverAuth";

const PRIVATE_HEADERS = {
  "Cache-Control": "private, no-store, no-cache, must-revalidate",
};

export async function GET(req) {
  const auth = await requireUser();
  if (!auth.user) {
    return NextResponse.json({ listings: [], ids: [] }, { headers: PRIVATE_HEADERS });
  }

  const idsOnly = new URL(req.url).searchParams.get("idsOnly") === "1";
  if (idsOnly) {
    const saved = await prisma.savedListing.findMany({
      where: { userId: auth.user.id },
      select: { listingId: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(
      { ids: saved.map((item) => item.listingId) },
      { headers: PRIVATE_HEADERS },
    );
  }

  const saved = await prisma.savedListing.findMany({
    where: { userId: auth.user.id },
    include: {
      listing: {
        select: {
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
          bedrooms: true,
          possession: true,
          reraNumber: true,
          photos: { take: 1, select: { id: true, url: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(
    {
      listings: saved.map((item) => item.listing),
      ids: saved.map((item) => item.listingId),
    },
    { headers: PRIVATE_HEADERS },
  );
}

export async function POST(req) {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const body = await req.json().catch(() => null);
  if (!body?.listingId) return NextResponse.json({ error: "Listing is required" }, { status: 400 });
  const listing = await prisma.listing.findFirst({ where: { id: body.listingId, status: { in: ["APPROVED", "ACTIVE"] }, blocked: false }, select: { id: true } });
  if (!listing) return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  await prisma.savedListing.upsert({ where: { userId_listingId: { userId: auth.user.id, listingId: listing.id } }, update: {}, create: { userId: auth.user.id, listingId: listing.id } });
  return NextResponse.json({ saved: true });
}

export async function DELETE(req) {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const listingId = new URL(req.url).searchParams.get("listingId");
  if (!listingId) return NextResponse.json({ error: "Listing is required" }, { status: 400 });
  await prisma.savedListing.deleteMany({ where: { userId: auth.user.id, listingId } });
  return NextResponse.json({ saved: false });
}
