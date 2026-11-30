import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "src", "data");
const RECYCLE_BIN_FILE = path.join(DATA_DIR, "recycleBin.json");

function ensureFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(RECYCLE_BIN_FILE)) {
    fs.writeFileSync(RECYCLE_BIN_FILE, JSON.stringify([], null, 2), "utf8");
  }
}

export function getRecycleBinItems() {
  try {
    ensureFile();
    const raw = fs.readFileSync(RECYCLE_BIN_FILE, "utf8");
    return JSON.parse(raw || "[]");
  } catch (err) {
    console.error("Error reading recycle bin:", err);
    return [];
  }
}

export function saveRecycleBinItem({
  type, // "PROPERTY" | "HOUSE" | "BUILDER" | "FESTIVAL_OFFER" | "USER"
  originalId,
  title,
  subtitle = "",
  deletedBy, // { id, name, email, role }
  note = "",
  metaData = {},
}) {
  try {
    ensureFile();
    const items = getRecycleBinItems();
    const newItem = {
      id: `bin_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      type: type.toUpperCase(),
      originalId,
      title: title || "Untitled",
      subtitle: subtitle || "",
      deletedAt: new Date().toISOString(),
      deletedBy: {
        id: deletedBy?.id || "admin",
        name: deletedBy?.name || "Admin",
        email: deletedBy?.email || "admin@yourdreamland.com",
        role: deletedBy?.role || "ADMIN",
      },
      note: note || "",
      metaData: metaData || {},
    };

    items.unshift(newItem);
    fs.writeFileSync(RECYCLE_BIN_FILE, JSON.stringify(items, null, 2), "utf8");
    return newItem;
  } catch (err) {
    console.error("Error saving to recycle bin:", err);
    return null;
  }
}

export function removeRecycleBinItem(id) {
  try {
    ensureFile();
    const items = getRecycleBinItems();
    const filtered = items.filter((item) => item.id !== id);
    fs.writeFileSync(RECYCLE_BIN_FILE, JSON.stringify(filtered, null, 2), "utf8");
    return true;
  } catch (err) {
    console.error("Error removing from recycle bin:", err);
    return false;
  }
}
