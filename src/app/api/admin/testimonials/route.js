import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/serverAuth";
import { saveRecycleBinItem } from "@/lib/recycleBin";
import { invalidateHomepageContentCache } from "@/lib/cacheInvalidation";
import fs from "fs";
import path from "path";
import defaultTestimonials from "@/data/testimonials.json";

export const dynamic = "force-dynamic";

const DATA_FILE = path.join(process.cwd(), "src", "data", "testimonials.json");

function getTestimonials() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(defaultTestimonials, null, 2), "utf8");
      return defaultTestimonials;
    }
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(raw || "[]");
  } catch (err) {
    console.error("Error reading testimonials:", err);
    return defaultTestimonials;
  }
}

function saveTestimonials(items) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), "utf8");
}

export async function GET() {
  return NextResponse.json({ testimonials: getTestimonials() });
}

export async function POST(req) {
  try {
    const auth = await requireAdmin();
    if (!auth.user || auth.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Only Super Admin can manage testimonials." }, { status: 403 });
    }

    const body = await req.json();
    const { name, role, location, rating = 5, text, initials } = body;

    if (!name || !text) {
      return NextResponse.json({ error: "Name and testimonial text are required." }, { status: 400 });
    }

    const items = getTestimonials();
    const newItem = {
      id: Date.now(),
      name: name.trim(),
      role: role?.trim() || "Property Buyer",
      location: location?.trim() || "Delhi NCR",
      rating: Number(rating) || 5,
      initials: initials?.trim() || name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2),
      text: text.trim(),
    };

    items.unshift(newItem);
    saveTestimonials(items);
    invalidateHomepageContentCache();

    return NextResponse.json({ ok: true, testimonial: newItem });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    const auth = await requireAdmin();
    if (!auth.user || auth.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Only Super Admin can edit testimonials." }, { status: 403 });
    }

    const body = await req.json();
    const { id, name, role, location, rating, text, initials } = body;

    if (!id) {
      return NextResponse.json({ error: "Testimonial ID required." }, { status: 400 });
    }

    const items = getTestimonials();
    const index = items.findIndex((t) => String(t.id) === String(id));
    if (index === -1) {
      return NextResponse.json({ error: "Testimonial not found." }, { status: 404 });
    }

    items[index] = {
      ...items[index],
      name: name !== undefined ? name.trim() : items[index].name,
      role: role !== undefined ? role.trim() : items[index].role,
      location: location !== undefined ? location.trim() : items[index].location,
      rating: rating !== undefined ? Number(rating) : items[index].rating,
      initials: initials !== undefined ? initials.trim() : items[index].initials,
      text: text !== undefined ? text.trim() : items[index].text,
    };

    saveTestimonials(items);
    invalidateHomepageContentCache();
    return NextResponse.json({ ok: true, testimonial: items[index] });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const auth = await requireAdmin();
    if (!auth.user || auth.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Only Super Admin can delete testimonials." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const reason = searchParams.get("reason") || "Deleted by Super Admin";

    if (!id) {
      return NextResponse.json({ error: "Testimonial ID required." }, { status: 400 });
    }

    const items = getTestimonials();
    const item = items.find((t) => String(t.id) === String(id));
    if (!item) {
      return NextResponse.json({ error: "Testimonial not found." }, { status: 404 });
    }

    // Save to Recycle Bin with full metadata
    saveRecycleBinItem({
      type: "TESTIMONIAL",
      originalId: String(item.id),
      title: `${item.name} (${item.role})`,
      subtitle: `${item.location} · Rating: ${item.rating}★`,
      deletedBy: {
        id: auth.user.id,
        name: auth.user.name,
        email: auth.user.email,
        role: auth.user.role,
      },
      note: reason,
      metaData: item,
    });

    const updated = items.filter((t) => String(t.id) !== String(id));
    saveTestimonials(updated);
    invalidateHomepageContentCache();

    return NextResponse.json({ ok: true, message: "Testimonial moved to Recycle Bin." });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
