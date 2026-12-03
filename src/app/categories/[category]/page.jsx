import { notFound } from "next/navigation";
import CategoryLanding from "@/components/CategoryLanding";
import { CONTENT_CATEGORIES, categoryFromSlug } from "@/lib/contentCategories";

export const revalidate = 60;

export function generateStaticParams() {
  return CONTENT_CATEGORIES
    .filter((category) => category.slug !== "cities")
    .map((category) => ({ category: category.slug }));
}

export default async function CategoryPage({ params }) {
  const { category } = await params;
  if (!categoryFromSlug(category) || category === "cities") notFound();
  return <CategoryLanding slug={category} />;
}
