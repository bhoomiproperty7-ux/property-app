export function optimizeImageUrl(url, { width = 900, quality = 80 } = {}) {
  if (!url || typeof url !== "string") return "";

  if (url.includes("res.cloudinary.com") && url.includes("/image/upload/")) {
    const marker = "/image/upload/";
    const idx = url.indexOf(marker);
    const prefix = url.slice(0, idx + marker.length);
    const rest = url.slice(idx + marker.length);
    // Avoid duplicating transformations if already present
    if (/^(f_|q_|w_|c_)/.test(rest)) return url;
    return `${prefix}f_auto,q_auto:good,w_${width},c_limit/${rest}`;
  }

  if (url.includes("images.unsplash.com")) {
    try {
      const parsed = new URL(url);
      if (!parsed.searchParams.has("auto")) parsed.searchParams.set("auto", "format");
      if (!parsed.searchParams.has("fit")) parsed.searchParams.set("fit", "crop");
      parsed.searchParams.set("w", String(width));
      parsed.searchParams.set("q", String(quality));
      return parsed.toString();
    } catch {
      return url;
    }
  }

  return url;
}

export function isNextImageSupported(url) {
  if (!url || typeof url !== "string") return false;
  if (url.startsWith("/")) return true;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      (parsed.hostname === "res.cloudinary.com" || parsed.hostname === "images.unsplash.com")
    );
  } catch {
    return false;
  }
}
