"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const AdminContext = createContext({
  adminUser: null,
  role: null,
  counts: {},
  setCounts: () => {},
  adjustCount: () => {},
  refreshCounts: async () => null,
  dashboardCache: null,
  setDashboardCache: () => {},
  invalidateDashboardCache: () => {},
  isDashboardFresh: () => false,
  getRouteCache: () => null,
  setRouteCache: () => {},
  invalidateRouteCache: () => {},
  fetchWithDedup: async () => null,
  clearAllClientCaches: () => {},
});

const COUNTS_POLL_INTERVAL_MS = 45_000;
const DASHBOARD_CLIENT_TTL_MS = 15_000;
const ROUTE_CACHE_FRESH_MS = 20_000;
const ROUTE_CACHE_MAX_ENTRIES = 60;

export function AdminProvider({ initialAdmin, children }) {
  const pathname = usePathname();
  const [counts, setCounts] = useState({});
  const [role, setRole] = useState(initialAdmin?.role || null);
  const [dashboardState, setDashboardState] = useState(null);
  const dashboardFetchedAtRef = useRef(0);
  const countsFetchedAtRef = useRef(0);
  const countsInFlightRef = useRef(null);

  // Scoped strictly to authenticated admin identity (prevents cross-admin cache reuse)
  const adminScope = initialAdmin?.id ? `${initialAdmin.id}:${initialAdmin.role}` : "anon";
  const scopeRef = useRef(adminScope);
  const routeCacheRef = useRef(new Map());
  const inFlightRequestsRef = useRef(new Map());

  useEffect(() => {
    if (scopeRef.current !== adminScope) {
      scopeRef.current = adminScope;
      routeCacheRef.current.clear();
      inFlightRequestsRef.current.clear();
      dashboardFetchedAtRef.current = 0;
      countsFetchedAtRef.current = 0;
    }
  }, [adminScope]);

  const markSeenForPath = useCallback((currentPath) => {
    if (typeof window === "undefined" || !currentPath) return;
    if (currentPath.startsWith("/admin/users") && !currentPath.startsWith("/admin/users/delete")) {
      localStorage.setItem("yourdreamland_admin_seen_users_at", new Date().toISOString());
      setCounts((prev) => ({ ...prev, newUsers: 0 }));
    }
    if (currentPath.startsWith("/admin/inquiries")) {
      localStorage.setItem("yourdreamland_admin_seen_inquiries_at", new Date().toISOString());
      setCounts((prev) => ({ ...prev, newInquiries: 0 }));
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      markSeenForPath(pathname);
    }, 0);
    return () => clearTimeout(timer);
  }, [pathname, markSeenForPath]);

  const refreshCounts = useCallback(async ({ force = false } = {}) => {
    if (typeof document !== "undefined" && document.visibilityState === "hidden" && !force) {
      return null;
    }
    if (!force && countsInFlightRef.current) {
      return countsInFlightRef.current;
    }
    if (!force && Date.now() - countsFetchedAtRef.current < 10_000) {
      return null;
    }

    const seenUsersAt =
      typeof window !== "undefined" ? localStorage.getItem("yourdreamland_admin_seen_users_at") : null;
    const seenInquiriesAt =
      typeof window !== "undefined" ? localStorage.getItem("yourdreamland_admin_seen_inquiries_at") : null;

    const params = new URLSearchParams();
    if (seenUsersAt) params.set("seenUsersAt", seenUsersAt);
    if (seenInquiriesAt) params.set("seenInquiriesAt", seenInquiriesAt);

    const query = params.toString();
    const req = fetch(`/api/admin/counts${query ? `?${query}` : ""}`, { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.counts) {
          countsFetchedAtRef.current = Date.now();
          setCounts((prev) => ({ ...prev, ...data.counts }));
        }
        if (data?.role) {
          setRole(data.role);
        }
        return data;
      })
      .catch(() => null)
      .finally(() => {
        if (countsInFlightRef.current === req) {
          countsInFlightRef.current = null;
        }
      });

    countsInFlightRef.current = req;
    return req;
  }, []);

  useEffect(() => {
    const isDashboard = pathname === "/admin" || pathname === "/admin/dashboard";
    let initialTimer = null;

    if (!isDashboard && Date.now() - countsFetchedAtRef.current > COUNTS_POLL_INTERVAL_MS) {
      initialTimer = setTimeout(() => {
        refreshCounts();
      }, 0);
    }

    const interval = setInterval(() => {
      if (typeof document === "undefined" || document.visibilityState === "visible") {
        refreshCounts();
      }
    }, COUNTS_POLL_INTERVAL_MS);

    const handleVisibility = () => {
      if (document.visibilityState === "visible" && Date.now() - countsFetchedAtRef.current > 20_000) {
        refreshCounts();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      if (initialTimer) clearTimeout(initialTimer);
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [pathname, refreshCounts]);

  const adjustCount = useCallback((key, delta) => {
    setCounts((prev) => ({
      ...prev,
      [key]: Math.max(0, Number(prev[key] || 0) + delta),
    }));
  }, []);

  const setDashboardCache = useCallback((data) => {
    dashboardFetchedAtRef.current = Date.now();
    setDashboardState(data);
    if (data?.stats) {
      countsFetchedAtRef.current = Date.now();
      setCounts((prev) => ({ ...prev, ...data.stats }));
    }
    if (data?.role) {
      setRole(data.role);
    }
  }, []);

  const invalidateDashboardCache = useCallback(() => {
    dashboardFetchedAtRef.current = 0;
  }, []);

  const isDashboardFresh = useCallback(
    () => Boolean(dashboardState && Date.now() - dashboardFetchedAtRef.current < DASHBOARD_CLIENT_TTL_MS),
    [dashboardState],
  );

  const getRouteCache = useCallback(
    (cacheKey, freshMs = ROUTE_CACHE_FRESH_MS) => {
      if (!cacheKey) return null;
      const scopedKey = `${adminScope}::${cacheKey}`;
      const entry = routeCacheRef.current.get(scopedKey);
      if (!entry) return null;
      return {
        data: entry.data,
        fetchedAt: entry.fetchedAt,
        isFresh: Date.now() - entry.fetchedAt < freshMs,
      };
    },
    [adminScope],
  );

  const setRouteCache = useCallback(
    (cacheKey, data) => {
      if (!cacheKey) return;
      const scopedKey = `${adminScope}::${cacheKey}`;
      if (routeCacheRef.current.size >= ROUTE_CACHE_MAX_ENTRIES) {
        const oldestKey = routeCacheRef.current.keys().next().value;
        if (oldestKey) routeCacheRef.current.delete(oldestKey);
      }
      routeCacheRef.current.set(scopedKey, { data, fetchedAt: Date.now() });
    },
    [adminScope],
  );

  const invalidateRouteCache = useCallback(
    (prefix = "") => {
      dashboardFetchedAtRef.current = 0;
      if (!prefix) {
        routeCacheRef.current.clear();
        return;
      }
      const scopedPrefix = `${adminScope}::${prefix}`;
      for (const key of routeCacheRef.current.keys()) {
        if (key.startsWith(scopedPrefix)) {
          routeCacheRef.current.delete(key);
        }
      }
    },
    [adminScope],
  );

  const fetchWithDedup = useCallback(
    async (cacheKey, fetcher) => {
      const scopedKey = `${adminScope}::${cacheKey}`;
      const existing = inFlightRequestsRef.current.get(scopedKey);
      if (existing) return existing;

      const promise = Promise.resolve()
        .then(fetcher)
        .then((data) => {
          if (data !== undefined && data !== null) {
            setRouteCache(cacheKey, data);
          }
          return data;
        })
        .finally(() => {
          if (inFlightRequestsRef.current.get(scopedKey) === promise) {
            inFlightRequestsRef.current.delete(scopedKey);
          }
        });

      inFlightRequestsRef.current.set(scopedKey, promise);
      return promise;
    },
    [adminScope, setRouteCache],
  );

  const clearAllClientCaches = useCallback(() => {
    routeCacheRef.current.clear();
    inFlightRequestsRef.current.clear();
    dashboardFetchedAtRef.current = 0;
    countsFetchedAtRef.current = 0;
    setDashboardState(null);
    setCounts({});
  }, []);

  const value = useMemo(
    () => ({
      adminUser: initialAdmin || null,
      role,
      counts,
      setCounts,
      adjustCount,
      refreshCounts,
      dashboardCache: dashboardState,
      setDashboardCache,
      invalidateDashboardCache,
      isDashboardFresh,
      getRouteCache,
      setRouteCache,
      invalidateRouteCache,
      fetchWithDedup,
      clearAllClientCaches,
    }),
    [
      initialAdmin,
      role,
      counts,
      adjustCount,
      refreshCounts,
      dashboardState,
      setDashboardCache,
      invalidateDashboardCache,
      isDashboardFresh,
      getRouteCache,
      setRouteCache,
      invalidateRouteCache,
      fetchWithDedup,
      clearAllClientCaches,
    ],
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  return useContext(AdminContext);
}
