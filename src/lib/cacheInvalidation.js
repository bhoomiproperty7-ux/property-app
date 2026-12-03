import { revalidatePath, revalidateTag } from "next/cache";

export function invalidateListingsCache({ listingId } = {}) {
  try {
    revalidateTag("listings", "max");
    revalidateTag("homepage", "max");
    revalidatePath("/");
    revalidatePath("/properties");
    revalidatePath("/listings");
    revalidatePath("/projects");
    if (listingId) {
      revalidateTag(`listing-${listingId}`, "max");
      revalidatePath(`/listings/${listingId}`);
      revalidatePath(`/properties/${listingId}`);
    }
  } catch (err) {
    console.warn("Cache invalidation warning (listings):", err?.message);
  }
}

export function invalidateCategoryCache(category) {
  try {
    revalidateTag("category-posts", "max");
    revalidateTag("listings", "max");
    if (category) {
      revalidatePath(`/categories/${String(category).toLowerCase()}`);
    }
  } catch (err) {
    console.warn("Cache invalidation warning (category):", err?.message);
  }
}

export function invalidateHomepageContentCache() {
  try {
    revalidateTag("homepage", "max");
    revalidatePath("/");
  } catch (err) {
    console.warn("Cache invalidation warning (homepage):", err?.message);
  }
}
