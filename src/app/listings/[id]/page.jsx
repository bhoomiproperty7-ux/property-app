import { notFound } from "next/navigation";
import ListingDetailView from "@/components/ListingDetailView";
import { formatPrice } from "@/lib/formatters";
import {
  getCachedListingDetail,
  getTopApprovedListingIds,
} from "@/lib/getListings";

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  const ids = await getTopApprovedListingIds(24);
  return ids.map((id) => ({ id }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const listing = await getCachedListingDetail(id).catch(() => null);
  if (!listing) notFound();

  const priceText = formatPrice(listing.price, listing.purpose);
  const title = `${listing.title} in ${listing.area}, ${listing.city} | Yourdreamland`;
  const description =
    listing.description?.slice(0, 155) ||
    `${listing.title} for ${listing.purpose === "RENT" ? "Rent" : "Sale"} at ${priceText} in ${listing.area}, ${listing.city}. Verified property on Yourdreamland.`;
  const coverUrl = listing.photos?.[0]?.url;

  return {
    title,
    description,
    alternates: {
      canonical: `/listings/${listing.id}`,
    },
    openGraph: {
      title,
      description,
      url: `/listings/${listing.id}`,
      type: "website",
      ...(coverUrl ? { images: [{ url: coverUrl, alt: listing.title }] } : {}),
    },
    robots: { index: true, follow: true },
  };
}

export default async function ListingDetailPage({ params }) {
  const { id } = await params;
  const listing = await getCachedListingDetail(id).catch(() => null);
  if (!listing) notFound();

  return (
    <ListingDetailView
      listing={listing}
      initialIsOwner={false}
      isPrivatePreview={false}
    />
  );
}
