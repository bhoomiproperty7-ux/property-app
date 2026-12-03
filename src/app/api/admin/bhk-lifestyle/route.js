import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/serverAuth";
import { saveRecycleBinItem } from "@/lib/recycleBin";
import { invalidateHomepageContentCache } from "@/lib/cacheInvalidation";
import fs from "fs";
import path from "path";
import defaultBhk from "@/data/bhkLifestyle.json";

export const dynamic = "force-dynamic";

const DATA_FILE = path.join(process.cwd(), "src", "data", "bhkLifestyle.json");

function getBhkOptions() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(defaultBhk, null, 2), "utf8");
      return defaultBhk;
    }
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(raw || "[]");
  } catch (err) {
    console.error("Error reading BHK lifestyle options:", err);
    return defaultBhk;
  }
}

function saveBhkOptions(items) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), "utf8");
}

export async function GET() {
  return NextResponse.json({ bhkOptions: getBhkOptions() });
}

export async function POST(req) {
  try {
    const auth = await requireAdmin();
    if (!auth.user || auth.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Only Super Admin can add BHK options." }, { status: 403 });
    }

    const body = await req.json();
    const { id, title, subtitle, description, idealFor, size, features, lifestyle, priceRange, image } = body;

    if (!id || !title) {
      return NextResponse.json({ error: "BHK Name (e.g. 6 BHK) and Title are required." }, { status: 400 });
    }

    const items = getBhkOptions();
    if (items.some((b) => b.id.toLowerCase() === id.trim().toLowerCase())) {
      return NextResponse.json({ error: "A BHK with this name already exists." }, { status: 400 });
    }

    const newItem = {
      id: id.trim(),
      title: title.trim(),
      subtitle: subtitle?.trim() || "",
      description: description?.trim() || "",
      idealFor: idealFor?.trim() || "Families & Home Buyers",
      size: size?.trim() || "1,000+ Sq.Ft.",
      features: Array.isArray(features) ? features : (features || "").split("\n").map((f) => f.trim()).filter(Boolean),
      lifestyle: lifestyle?.trim() || "",
      priceRange: priceRange?.trim() || "On Request",
      image: image?.trim() || "https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=1200&q=90",
    };

    items.push(newItem);
    saveBhkOptions(items);
    invalidateHomepageContentCache();

    return NextResponse.json({ ok: true, bhk: newItem });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    const auth = await requireAdmin();
    if (!auth.user || auth.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Only Super Admin can edit BHK lifestyle." }, { status: 403 });
    }

    const body = await req.json();
    const { id, title, subtitle, description, idealFor, size, features, lifestyle, priceRange, image } = body;

    if (!id) {
      return NextResponse.json({ error: "BHK ID required." }, { status: 400 });
    }

    const items = getBhkOptions();
    const index = items.findIndex((b) => b.id.toLowerCase() === id.trim().toLowerCase());
    if (index === -1) {
      return NextResponse.json({ error: "BHK option not found." }, { status: 404 });
    }

    items[index] = {
      ...items[index],
      title: title !== undefined ? title.trim() : items[index].title,
      subtitle: subtitle !== undefined ? subtitle.trim() : items[index].subtitle,
      description: description !== undefined ? description.trim() : items[index].description,
      idealFor: idealFor !== undefined ? idealFor.trim() : items[index].idealFor,
      size: size !== undefined ? size.trim() : items[index].size,
      features: features !== undefined
        ? (Array.isArray(features) ? features : String(features).split("\n").map((f) => f.trim()).filter(Boolean))
        : items[index].features,
      lifestyle: lifestyle !== undefined ? lifestyle.trim() : items[index].lifestyle,
      priceRange: priceRange !== undefined ? priceRange.trim() : items[index].priceRange,
      image: image !== undefined ? image.trim() : items[index].image,
    };

    saveBhkOptions(items);
    invalidateHomepageContentCache();
    return NextResponse.json({ ok: true, bhk: items[index] });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const auth = await requireAdmin();
    if (!auth.user || auth.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Only Super Admin can delete BHK option." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const reason = searchParams.get("reason") || "Deleted by Super Admin";

    if (!id) {
      return NextResponse.json({ error: "BHK ID required." }, { status: 400 });
    }

    const items = getBhkOptions();
    const item = items.find((b) => b.id.toLowerCase() === id.trim().toLowerCase());
    if (!item) {
      return NextResponse.json({ error: "BHK option not found." }, { status: 404 });
    }

    // Save to Recycle Bin
    saveRecycleBinItem({
      type: "BHK_LIFESTYLE",
      originalId: item.id,
      title: `${item.id}: ${item.title}`,
      subtitle: `${item.idealFor} · ${item.size}`,
      deletedBy: {
        id: auth.user.id,
        name: auth.user.name,
        email: auth.user.email,
        role: auth.user.role,
      },
      note: reason,
      metaData: item,
    });

    const updated = items.filter((b) => b.id.toLowerCase() !== id.trim().toLowerCase());
    saveBhkOptions(updated);
    invalidateHomepageContentCache();

    return NextResponse.json({ ok: true, message: "BHK option moved to Recycle Bin." });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
