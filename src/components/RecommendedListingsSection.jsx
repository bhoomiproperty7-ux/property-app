import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PropertyCard from "@/components/PropertyCard";
import { getCachedRelatedListings } from "@/lib/getListings";
import { serializeForClient } from "@/lib/formatters";
import { OwnerHiddenSection } from "@/components/ListingInteractiveClient";

export function RecommendedListingsSkeleton() {
  return (
    <section className="mt-16 border-t border-gray-200/80 pt-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="h-3.5 w-28 animate-pulse rounded bg-rose-100" />
          <div className="h-8 w-72 animate-pulse rounded-lg bg-gray-200" />
          <div className="h-4 w-80 max-w-full animate-pulse rounded bg-gray-100" />
        </div>
        <div className="h-4 w-32 animate-pulse rounded bg-rose-100" />
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm"
          >
            <div className="aspect-[4/3] animate-pulse bg-gray-200" />
            <div className="space-y-3 p-4">
              <div className="h-3.5 w-2/3 animate-pulse rounded bg-gray-100" />
              <div className="h-5 w-1/2 animate-pulse rounded bg-rose-100" />
              <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
              <div className="grid grid-cols-2 gap-2 pt-2">
                <div className="h-9 animate-pulse rounded-xl bg-gray-100" />
                <div className="h-9 animate-pulse rounded-xl bg-gray-100" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default async function RecommendedListingsSection({
  listingId,
  city,
  propertyType,
  purpose,
  ownerId,
  initialIsOwner = false,
}) {
  let recommendedListings = [];
  try {
    recommendedListings = await getCachedRelatedListings(listingId, {
      city,
      propertyType,
      purpose,
    });
  } catch {
    recommendedListings = [];
  }

  if (!recommendedListings.length) return null;

  return (
    <OwnerHiddenSection ownerId={ownerId} initialIsOwner={initialIsOwner}>
      <section className="mt-16 border-t border-gray-200/80 pt-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-[#c41920]">
              Similar Options
            </p>
            <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#180e0f] tracking-tight">
              Recommended Properties in {city}
            </h2>
            <p className="mt-2 text-base text-gray-700 font-medium">
              Handpicked verified properties matching this property type and locality.
            </p>
          </div>
          <Link
            href={`/properties?city=${encodeURIComponent(city)}`}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#c41920] hover:underline"
          >
            <span>View all in {city}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {serializeForClient(recommendedListings).map((recommendedListing) => (
            <PropertyCard key={recommendedListing.id} listing={recommendedListing} />
          ))}
        </div>
      </section>
    </OwnerHiddenSection>
  );
}
