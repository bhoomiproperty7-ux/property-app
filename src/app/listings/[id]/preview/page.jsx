import { notFound } from "next/navigation";
import ListingDetailView from "@/components/ListingDetailView";
import { getPrivateListingForPreview } from "@/lib/getListings";
import { currentUser, isScopedAreaAdmin } from "@/lib/serverAuth";

export const dynamic = "force-dynamic";

async function resolvePrivateListing(id) {
  const [viewer, listing] = await Promise.all([
    currentUser().catch(() => null),
    getPrivateListingForPreview(id).catch(() => null),
  ]);

  if (!viewer || !listing) return { listing: null, viewer: null };

  const isOwner = viewer.id === listing.ownerId;
  const canView =
    isOwner ||
    viewer.role === "SUPER_ADMIN" ||
    (isScopedAreaAdmin(viewer) && viewer.adminArea === listing.city);

  if (!canView) return { listing: null, viewer: null };

  return { listing, isOwner };
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const { listing } = await resolvePrivateListing(id);
  if (!listing) notFound();

  return {
    title: `Private Preview: ${listing.title} | Yourdreamland`,
    robots: { index: false, follow: false },
  };
}

export default async function PrivateListingPreviewPage({ params }) {
  const { id } = await params;
  const { listing, isOwner } = await resolvePrivateListing(id);
  if (!listing) notFound();

  return (
    <ListingDetailView
      listing={listing}
      initialIsOwner={Boolean(isOwner)}
      isPrivatePreview={true}
    />
  );
}
