import { NextResponse } from "next/server";
import { unstable_cache } from "next/cache";
import { getRecommendedListings } from "@/lib/getListings";
import { getUserLocationRecommendations } from "@/lib/locationIntelligence";

const PUBLIC_CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
};

const sortTypePriority = (list) =>
  [...list].sort((a, b) => {
    const order = (t) => (t === "HOUSE" ? 1 : t === "PLOT" ? 2 : 3);
    return order(a.propertyType) - order(b.propertyType);
  });

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const city = searchParams.get("city")?.trim() || "";

    if (!city) {
      const { listings } = await getRecommendedListings();
      return NextResponse.json(
        {
          listings: sortTypePriority(listings),
          city: "",
          hasLocationMatches: false,
        },
        { headers: PUBLIC_CACHE_HEADERS },
      );
    }

    const payload = await unstable_cache(
      async () => {
        const locationData = await getUserLocationRecommendations(city, { limit: 24 });
        const allListings = locationData?.allRecommendations || [];
        if (allListings.length > 0) {
          return {
            listings: sortTypePriority(allListings),
            city,
            hasLocationMatches: locationData.hasExactMatches || false,
          };
        }
        const { listings } = await getRecommendedListings();
        return {
          listings: sortTypePriority(listings),
          city,
          hasLocationMatches: false,
        };
      },
      ["api-recommended-v2", city.toLowerCase()],
      { tags: ["listings", "homepage"], revalidate: 60 },
    )();

    return NextResponse.json(payload, { headers: PUBLIC_CACHE_HEADERS });
  } catch (error) {
    console.error("GET /api/properties/recommended error:", error);
    return NextResponse.json({ listings: [], error: error.message }, { status: 500 });
  }
}
