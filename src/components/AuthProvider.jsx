"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

const AuthContext = createContext({
  user: undefined,
  loading: true,
  savedIds: new Set(),
  isSaved: () => false,
  toggleSave: async () => false,
  refreshAuth: async () => null,
  clearAuth: () => {},
});

export function AuthProvider({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(undefined);
  const [savedIds, setSavedIds] = useState(() => new Set());
  const [loading, setLoading] = useState(true);

  const inFlightRef = useRef(null);
  const mountedRef = useRef(true);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const refreshAuth = useCallback(async ({ force = false } = {}) => {
    if (!force && inFlightRef.current) {
      return inFlightRef.current;
    }

    const seq = ++requestSeqRef.current;
    const req = fetch("/api/auth/me?includeSaved=1", {
      credentials: "include",
      cache: "no-store",
    })
      .then(async (res) => {
        if (!res.ok) return { user: null, savedIds: [] };
        return res.json();
      })
      .catch(() => ({ user: null, savedIds: [] }))
      .then((data) => {
        if (mountedRef.current && seq === requestSeqRef.current) {
          setUser(data?.user ?? null);
          setSavedIds(new Set(Array.isArray(data?.savedIds) ? data.savedIds : []));
          setLoading(false);
        }
        return data?.user ?? null;
      })
      .finally(() => {
        if (inFlightRef.current === req) {
          inFlightRef.current = null;
        }
      });

    inFlightRef.current = req;
    return req;
  }, []);

  const clearAuth = useCallback(() => {
    requestSeqRef.current += 1;
    inFlightRef.current = null;
    setUser(null);
    setSavedIds(new Set());
    setLoading(false);
  }, []);

  const isAdminRoute = Boolean(pathname?.startsWith("/admin"));

  useEffect(() => {
    if (isAdminRoute) return undefined;

    const timer = setTimeout(() => {
      refreshAuth();
    }, 0);

    const handleAuthChanged = (event) => {
      if (event?.detail?.loggedOut) {
        clearAuth();
      } else {
        refreshAuth({ force: true });
      }
    };

    window.addEventListener("yourdreamland-auth-changed", handleAuthChanged);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("yourdreamland-auth-changed", handleAuthChanged);
    };
  }, [isAdminRoute, refreshAuth, clearAuth]);

  const isSaved = useCallback((listingId) => savedIds.has(listingId), [savedIds]);

  const toggleSave = useCallback(
    async (listingId) => {
      if (!listingId) return false;
      if (!user) {
        router.push(`/login?next=${encodeURIComponent(pathname || "/")}`);
        return false;
      }

      const wasSaved = savedIds.has(listingId);

      // Optimistic update
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (wasSaved) next.delete(listingId);
        else next.add(listingId);
        return next;
      });

      try {
        const response = await fetch(
          wasSaved ? `/api/saved?listingId=${encodeURIComponent(listingId)}` : "/api/saved",
          {
            method: wasSaved ? "DELETE" : "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            ...(wasSaved ? {} : { body: JSON.stringify({ listingId }) }),
          },
        );

        if (response.status === 401) {
          clearAuth();
          router.push(`/login?next=${encodeURIComponent(pathname || "/")}`);
          return false;
        }

        if (!response.ok) {
          // Roll back optimistic state
          setSavedIds((prev) => {
            const next = new Set(prev);
            if (wasSaved) next.add(listingId);
            else next.delete(listingId);
            return next;
          });
          return false;
        }

        return !wasSaved;
      } catch {
        setSavedIds((prev) => {
          const next = new Set(prev);
          if (wasSaved) next.add(listingId);
          else next.delete(listingId);
          return next;
        });
        return false;
      }
    },
    [user, savedIds, router, pathname, clearAuth],
  );

  const value = useMemo(
    () => ({
      user,
      loading: isAdminRoute ? false : loading,
      savedIds,
      isSaved,
      toggleSave,
      refreshAuth,
      clearAuth,
    }),
    [user, isAdminRoute, loading, savedIds, isSaved, toggleSave, refreshAuth, clearAuth],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
