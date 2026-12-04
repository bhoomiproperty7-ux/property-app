import { NextResponse } from "next/server";

// Short-lived in-memory cache strictly scoped per verified admin session
// (id + role + adminSessionVersion). Never shared across users or revoked sessions.
// On multi-instance Vercel serverless, bypass in-memory data caching across containers
// so mutations on one instance cannot leave stale reads on another instance.
const globalForAdminCache = globalThis;
const adminStore = globalForAdminCache.__adminSessionCache || new Map();
globalForAdminCache.__adminSessionCache = adminStore;

const DEFAULT_TTL_MS = 15_000;
const IS_MULTI_INSTANCE_SERVERLESS = Boolean(process.env.VERCEL);

export const ADMIN_PRIVATE_HEADERS = {
  "Cache-Control": "private, no-store, no-cache, must-revalidate, max-age=0",
  Pragma: "no-cache",
  Vary: "Cookie",
};

export function adminJson(payload, init = {}) {
  return NextResponse.json(payload, {
    ...init,
    headers: {
      ...ADMIN_PRIVATE_HEADERS,
      ...(init.headers || {}),
    },
  });
}

export function getAdminCacheKey(adminUser, scopeKey) {
  if (!adminUser?.id) return null;
  return `${adminUser.id}:${adminUser.role}:${adminUser.adminSessionVersion}:${adminUser.adminArea || ""}:${scopeKey}`;
}

export function getCachedAdminData(adminUser, scopeKey) {
  if (IS_MULTI_INSTANCE_SERVERLESS) return null;
  const key = getAdminCacheKey(adminUser, scopeKey);
  if (!key) return null;
  const entry = adminStore.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    adminStore.delete(key);
    return null;
  }
  return entry.value;
}

export function setCachedAdminData(adminUser, scopeKey, value, ttlMs = DEFAULT_TTL_MS) {
  if (IS_MULTI_INSTANCE_SERVERLESS) return;
  const key = getAdminCacheKey(adminUser, scopeKey);
  if (!key) return;
  if (adminStore.size > 200) {
    const oldestKey = adminStore.keys().next().value;
    if (oldestKey) adminStore.delete(oldestKey);
  }
  adminStore.set(key, { value, expiresAt: Date.now() + ttlMs });
}

export function invalidateAdminCaches() {
  adminStore.clear();
}
