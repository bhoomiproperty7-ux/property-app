import { NextResponse } from "next/server";
import { getRotatingSectionsData } from "@/lib/getListings";

export async function GET() {
  const data = await getRotatingSectionsData();
  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
