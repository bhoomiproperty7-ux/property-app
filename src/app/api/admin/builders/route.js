import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/serverAuth";
import { saveRecycleBinItem } from "@/lib/recycleBin";
import { invalidateHomepageContentCache } from "@/lib/cacheInvalidation";
import fs from "fs";
import path from "path";

const FILE_PATH = path.join(process.cwd(), "src", "data", "builders.json");

function readBuilders() {
  try {
    if (!fs.existsSync(FILE_PATH)) return [];
    return JSON.parse(fs.readFileSync(FILE_PATH, "utf8") || "[]");
  } catch (e) {
    return [];
  }
}

function writeBuilders(data) {
  fs.writeFileSync(FILE_PATH, JSON.stringify(data, null, 2), "utf8");
}

export async function GET() {
  try {
    const builders = readBuilders();
    return NextResponse.json({ builders });
  } catch (error) {
    return NextResponse.json({ error: "Failed to read builders" }, { status: 500 });
  }
}

// POST: Add new Builder (Super Admin only)
export async function POST(req) {
  try {
    const auth = await requireAdmin();
    if (!auth.user || auth.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Super Admin permission required" }, { status: 403 });
    }

    const body = await req.json();
    const { name, projects, description, initial, city } = body;

    if (!name?.trim()) {
      return NextResponse.json({ error: "Builder name is required" }, { status: 400 });
    }

    const builders = readBuilders();
    const newBuilder = {
      id: `b-${Date.now()}`,
      name: name.trim(),
      projects: projects?.trim() || "10+ Projects",
      description: description?.trim() || "Premium developments",
      initial: initial?.trim() || name.trim().slice(0, 2).toUpperCase(),
      city: city?.trim() || "Delhi NCR",
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    builders.unshift(newBuilder);
    writeBuilders(builders);
    invalidateHomepageContentCache();

    return NextResponse.json({ ok: true, builder: newBuilder });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Failed to create builder" }, { status: 500 });
  }
}

// PUT / PATCH: Edit Builder
export async function PATCH(req) {
  try {
    const auth = await requireAdmin();
    if (!auth.user || auth.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Super Admin permission required" }, { status: 403 });
    }

    const body = await req.json();
    const { id, name, projects, description, initial, city, isActive } = body;

    if (!id) return NextResponse.json({ error: "Builder ID required" }, { status: 400 });

    const builders = readBuilders();
    const idx = builders.findIndex((b) => b.id === id);
    if (idx === -1) return NextResponse.json({ error: "Builder not found" }, { status: 404 });

    builders[idx] = {
      ...builders[idx],
      name: name !== undefined ? name.trim() : builders[idx].name,
      projects: projects !== undefined ? projects.trim() : builders[idx].projects,
      description: description !== undefined ? description.trim() : builders[idx].description,
      initial: initial !== undefined ? initial.trim() : builders[idx].initial,
      city: city !== undefined ? city.trim() : builders[idx].city,
      isActive: isActive !== undefined ? Boolean(isActive) : builders[idx].isActive,
      updatedAt: new Date().toISOString(),
    };

    writeBuilders(builders);
    invalidateHomepageContentCache();
    return NextResponse.json({ ok: true, builder: builders[idx] });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Failed to update builder" }, { status: 500 });
  }
}

// DELETE: Soft delete builder -> Moves to Recycle Bin
export async function DELETE(req) {
  try {
    const auth = await requireAdmin();
    if (!auth.user || auth.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Super Admin permission required" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const note = searchParams.get("note") || "Deleted by Super Admin";

    if (!id) return NextResponse.json({ error: "Builder ID required" }, { status: 400 });

    const builders = readBuilders();
    const target = builders.find((b) => b.id === id);
    if (!target) return NextResponse.json({ error: "Builder not found" }, { status: 404 });

    // 1. Move to Recycle Bin with complete metadata
    saveRecycleBinItem({
      type: "BUILDER",
      originalId: target.id,
      title: target.name,
      subtitle: `${target.projects} · ${target.city}`,
      deletedBy: {
        id: auth.user.id,
        name: auth.user.name,
        email: auth.user.email,
        role: auth.user.role,
      },
      note,
      metaData: target,
    });

    // 2. Remove from active list
    const filtered = builders.filter((b) => b.id !== id);
    writeBuilders(filtered);
    invalidateHomepageContentCache();

    return NextResponse.json({
      ok: true,
      message: `Builder "${target.name}" moved to Recycle Bin`,
    });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Failed to delete builder" }, { status: 500 });
  }
}
