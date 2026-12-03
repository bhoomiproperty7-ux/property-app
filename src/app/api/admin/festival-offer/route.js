import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/serverAuth";
import { saveRecycleBinItem } from "@/lib/recycleBin";
import { invalidateHomepageContentCache } from "@/lib/cacheInvalidation";
import fs from "fs";
import path from "path";

const FILE_PATH = path.join(process.cwd(), "src", "data", "festivalOffer.json");

function readOffer() {
  try {
    if (!fs.existsSync(FILE_PATH)) return null;
    return JSON.parse(fs.readFileSync(FILE_PATH, "utf8"));
  } catch (e) {
    return null;
  }
}

function writeOffer(data) {
  fs.writeFileSync(FILE_PATH, JSON.stringify(data, null, 2), "utf8");
}

export async function GET() {
  try {
    const offer = readOffer();
    return NextResponse.json({ offer });
  } catch (error) {
    return NextResponse.json({ error: "Failed to read offer" }, { status: 500 });
  }
}

// PATCH: Update Festival Offer content (Super Admin only)
export async function PATCH(req) {
  try {
    const auth = await requireAdmin();
    if (!auth.user || auth.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Super Admin permission required" }, { status: 403 });
    }

    const body = await req.json();
    const current = readOffer() || {};
    const updated = {
      ...current,
      ...body,
      updatedAt: new Date().toISOString(),
    };

    writeOffer(updated);
    invalidateHomepageContentCache();
    return NextResponse.json({ ok: true, offer: updated });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Failed to update offer" }, { status: 500 });
  }
}

// DELETE: Deactivate & Move current offer to Recycle Bin
export async function DELETE(req) {
  try {
    const auth = await requireAdmin();
    if (!auth.user || auth.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Super Admin permission required" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const note = searchParams.get("note") || "Festival offer archived by Super Admin";

    const current = readOffer();
    if (!current) {
      return NextResponse.json({ error: "No offer configured" }, { status: 404 });
    }

    // 1. Move to Recycle Bin
    saveRecycleBinItem({
      type: "FESTIVAL_OFFER",
      originalId: "current-festival-offer",
      title: current.heading || "Festival Offer",
      subtitle: `${current.year || "2026"} · ${current.offerBadge || "Exclusive"}`,
      deletedBy: {
        id: auth.user.id,
        name: auth.user.name,
        email: auth.user.email,
        role: auth.user.role,
      },
      note,
      metaData: current,
    });

    // 2. Mark inactive
    writeOffer({ ...current, isActive: false });
    invalidateHomepageContentCache();

    return NextResponse.json({ ok: true, message: "Festival offer moved to Recycle Bin" });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Failed to delete offer" }, { status: 500 });
  }
}
