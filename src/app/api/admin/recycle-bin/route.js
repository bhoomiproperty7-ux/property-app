import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/serverAuth";
import { prisma, withDbRetry } from "@/lib/prisma";
import { getRecycleBinItems, removeRecycleBinItem } from "@/lib/recycleBin";
import { invalidateHomepageContentCache, invalidateListingsCache } from "@/lib/cacheInvalidation";
import { adminJson, invalidateAdminCaches } from "@/lib/adminCache";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

function toLightweightItem(item) {
  return {
    id: item.id,
    type: item.type,
    originalId: item.originalId,
    title: item.title,
    subtitle: item.subtitle,
    deletedAt: item.deletedAt,
    deletedBy: item.deletedBy,
    note: item.note || "",
    searchCity: item.metaData?.city || "",
  };
}

export async function GET(req) {
  try {
    const auth = await requireAdmin();
    if (!auth.user) {
      return adminJson({ error: auth.error }, { status: auth.status });
    }

    if (auth.user.role !== "SUPER_ADMIN") {
      return adminJson(
        { error: "Access denied. Only Super Admin can view Recycle Bin." },
        { status: 403 },
      );
    }

    const { searchParams } = new URL(req.url);
    const targetId = searchParams.get("id");
    const includeMeta = searchParams.get("includeMeta") === "1";

    // On-demand single item full metadata inspection
    if (targetId && includeMeta) {
      if (targetId.startsWith("usr_")) {
        const realId = targetId.replace("usr_", "");
        const u = await withDbRetry(() =>
          prisma.deletedUser.findUnique({ where: { id: realId } }),
        );
        if (!u) return NextResponse.json({ error: "Item not found" }, { status: 404 });
        return NextResponse.json({
          metaData: {
            name: u.name,
            email: u.email,
            phone: u.phone,
            role: u.role,
            verificationStatus: u.verificationStatus,
            reRegisteredAt: u.reRegisteredAt,
          },
        });
      }
      const jsonItems = getRecycleBinItems();
      const found = jsonItems.find((i) => i.id === targetId);
      if (!found) return NextResponse.json({ error: "Item not found" }, { status: 404 });
      return NextResponse.json({ metaData: found.metaData || {} });
    }

    // 1. JSON-stored recycle items (lightweight summary for list rendering)
    const jsonItems = getRecycleBinItems().map(toLightweightItem);

    // 2. Fetch soft-deleted users from DB (excluding passwordHash / plainPassword on list view)
    let deletedUserItems = [];
    try {
      if (prisma.deletedUser) {
        const dUsers = await withDbRetry(() =>
          prisma.deletedUser.findMany({
            orderBy: { deletedAt: "desc" },
            take: 100,
            select: {
              id: true,
              originalUserId: true,
              name: true,
              email: true,
              phone: true,
              role: true,
              verificationStatus: true,
              deletedAt: true,
              deletedBy: true,
              note: true,
              reRegisteredAt: true,
            },
          }),
        );

        const adminIds = [...new Set(dUsers.map((u) => u.deletedBy).filter(Boolean))];
        const admins =
          adminIds.length > 0
            ? await withDbRetry(() =>
                prisma.user.findMany({
                  where: { id: { in: adminIds } },
                  select: { id: true, name: true, email: true, role: true },
                }),
              )
            : [];
        const adminMap = Object.fromEntries(admins.map((a) => [a.id, a]));

        deletedUserItems = dUsers.map((u) => ({
          id: `usr_${u.id}`,
          type: "USER",
          originalId: u.originalUserId || u.id,
          title: u.name,
          subtitle: `${u.role} · ${u.email} · ${u.phone}`,
          deletedAt: u.deletedAt,
          deletedBy: adminMap[u.deletedBy] || { name: "Admin", email: "admin", role: "ADMIN" },
          note: u.note || "",
          searchCity: "",
        }));
      }
    } catch (e) {
      console.warn("DeletedUser fetch error in recycle bin:", e.message);
    }

    const allItems = [...jsonItems, ...deletedUserItems].sort(
      (a, b) => new Date(b.deletedAt) - new Date(a.deletedAt),
    );

    return adminJson({
      items: allItems,
      total: allItems.length,
      counts: {
        all: allItems.length,
        properties: allItems.filter((i) => i.type === "PROPERTY" || i.type === "HOUSE").length,
        houses: allItems.filter((i) => i.type === "HOUSE").length,
        users: allItems.filter((i) => i.type === "USER").length,
        builders: allItems.filter((i) => i.type === "BUILDER").length,
        festival: allItems.filter((i) => i.type === "FESTIVAL_OFFER").length,
        testimonials: allItems.filter((i) => i.type === "TESTIMONIAL").length,
        bhkLifestyle: allItems.filter((i) => i.type === "BHK_LIFESTYLE").length,
      },
    });
  } catch (error) {
    console.error("GET /api/admin/recycle-bin error:", error);
    return NextResponse.json({ error: "Failed to fetch recycle bin" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const auth = await requireAdmin();
    if (!auth.user || auth.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Super Admin authorization required" }, { status: 403 });
    }

    const body = await req.json();
    const { id, type, action } = body;

    if (action !== "RESTORE") {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    if (type === "BUILDER") {
      const items = getRecycleBinItems();
      const target = items.find((i) => i.id === id);
      if (target && target.metaData) {
        const filePath = path.join(process.cwd(), "src", "data", "builders.json");
        const builders = JSON.parse(fs.readFileSync(filePath, "utf8") || "[]");
        builders.push(target.metaData);
        fs.writeFileSync(filePath, JSON.stringify(builders, null, 2), "utf8");
        removeRecycleBinItem(id);
        invalidateHomepageContentCache();
        invalidateAdminCaches();
        return NextResponse.json({ ok: true, id, message: "Builder restored successfully" });
      }
    }

    if (type === "TESTIMONIAL") {
      const items = getRecycleBinItems();
      const target = items.find((i) => i.id === id);
      if (target && target.metaData) {
        const filePath = path.join(process.cwd(), "src", "data", "testimonials.json");
        const list = JSON.parse(fs.readFileSync(filePath, "utf8") || "[]");
        list.push(target.metaData);
        fs.writeFileSync(filePath, JSON.stringify(list, null, 2), "utf8");
        removeRecycleBinItem(id);
        invalidateHomepageContentCache();
        invalidateAdminCaches();
        return NextResponse.json({ ok: true, id, message: "Testimonial restored successfully" });
      }
    }

    if (type === "BHK_LIFESTYLE") {
      const items = getRecycleBinItems();
      const target = items.find((i) => i.id === id);
      if (target && target.metaData) {
        const filePath = path.join(process.cwd(), "src", "data", "bhkLifestyle.json");
        const list = JSON.parse(fs.readFileSync(filePath, "utf8") || "[]");
        list.push(target.metaData);
        fs.writeFileSync(filePath, JSON.stringify(list, null, 2), "utf8");
        removeRecycleBinItem(id);
        invalidateHomepageContentCache();
        invalidateAdminCaches();
        return NextResponse.json({ ok: true, id, message: "BHK Lifestyle option restored successfully" });
      }
    }

    if (type === "FESTIVAL_OFFER") {
      const items = getRecycleBinItems();
      const target = items.find((i) => i.id === id);
      if (target && target.metaData) {
        const filePath = path.join(process.cwd(), "src", "data", "festivalOffer.json");
        fs.writeFileSync(filePath, JSON.stringify({ ...target.metaData, isActive: true }, null, 2), "utf8");
        removeRecycleBinItem(id);
        invalidateHomepageContentCache();
        invalidateAdminCaches();
        return NextResponse.json({ ok: true, id, message: "Festival offer restored successfully" });
      }
    }

    if (type === "PROPERTY" || type === "HOUSE") {
      const items = getRecycleBinItems();
      const target = items.find((i) => i.id === id);
      if (target && target.metaData) {
        const p = target.metaData;
        try {
          await prisma.listing.create({
            data: {
              title: p.title,
              purpose: p.purpose || "SALE",
              propertyType: p.propertyType || "HOUSE",
              postedBy: p.postedBy || "OWNER",
              status: "ACTIVE",
              city: p.city || "Moradabad",
              area: p.area || "Prime Location",
              price: p.price || 0,
              contactNumber: p.contactNumber || "0000000000",
              sizeValue: p.sizeValue,
              sizeUnit: p.sizeUnit,
              bedrooms: p.bedrooms,
              bathrooms: p.bathrooms,
              description: p.description,
              ownerId: p.ownerId || auth.user.id,
            },
          });
        } catch (dbErr) {
          console.warn("DB restore error:", dbErr.message);
        }
        removeRecycleBinItem(id);
        invalidateListingsCache();
        invalidateAdminCaches();
        return NextResponse.json({ ok: true, id, message: "Property restored successfully" });
      }
    }

    removeRecycleBinItem(id);
    invalidateAdminCaches();
    return NextResponse.json({ ok: true, id, message: "Restored successfully" });
  } catch (error) {
    console.error("POST /api/admin/recycle-bin restore error:", error);
    return NextResponse.json({ error: error.message || "Failed to restore item" }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const auth = await requireAdmin();
    if (!auth.user || auth.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Super Admin authorization required" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const type = searchParams.get("type");

    if (!id) {
      return NextResponse.json({ error: "Item ID required" }, { status: 400 });
    }

    if (type === "USER" && id.startsWith("usr_")) {
      const realDeletedUserId = id.replace("usr_", "");
      if (prisma.deletedUser) {
        await prisma.deletedUser
          .delete({
            where: { id: realDeletedUserId },
          })
          .catch(() => {});
      }
      invalidateAdminCaches();
      return NextResponse.json({ ok: true, id, message: "User permanently deleted from archive" });
    }

    const ok = removeRecycleBinItem(id);
    invalidateAdminCaches();
    return NextResponse.json({ ok, id, message: "Item permanently deleted from recycle bin" });
  } catch (error) {
    console.error("DELETE /api/admin/recycle-bin error:", error);
    return NextResponse.json({ error: error.message || "Failed to permanently delete item" }, { status: 500 });
  }
}
