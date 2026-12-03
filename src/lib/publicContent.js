import fs from "fs";
import path from "path";
import { unstable_cache } from "next/cache";
import defaultOffer from "@/data/festivalOffer.json";
import defaultBuilders from "@/data/builders.json";
import defaultBhk from "@/data/bhkLifestyle.json";
import defaultTestimonials from "@/data/testimonials.json";

function readJsonSafe(filename, fallback) {
  try {
    const filePath = path.join(process.cwd(), "src", "data", filename);
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, "utf8");
    return JSON.parse(raw || "null") ?? fallback;
  } catch {
    return fallback;
  }
}

export const getCachedFestivalOffer = unstable_cache(
  async () => readJsonSafe("festivalOffer.json", defaultOffer),
  ["public-festival-offer-v1"],
  { tags: ["homepage"], revalidate: 60 },
);

export const getCachedBuilders = unstable_cache(
  async () => {
    const builders = readJsonSafe("builders.json", defaultBuilders);
    return Array.isArray(builders) ? builders.filter((b) => b.isActive !== false) : [];
  },
  ["public-builders-v1"],
  { tags: ["homepage"], revalidate: 60 },
);

export const getCachedBhkLifestyle = unstable_cache(
  async () => {
    const options = readJsonSafe("bhkLifestyle.json", defaultBhk);
    return Array.isArray(options) ? options : defaultBhk;
  },
  ["public-bhk-lifestyle-v1"],
  { tags: ["homepage"], revalidate: 60 },
);

export const getCachedTestimonials = unstable_cache(
  async () => {
    const items = readJsonSafe("testimonials.json", defaultTestimonials);
    return Array.isArray(items) ? items : defaultTestimonials;
  },
  ["public-testimonials-v1"],
  { tags: ["homepage"], revalidate: 60 },
);
