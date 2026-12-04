"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import OptimizedImage from "@/components/OptimizedImage";
import { useAdmin } from "@/components/AdminContext";

const filters = [
  ["ALL", "All"],
  ["DRAFT", "Draft"],
  ["PENDING", "Pending"],
  ["UNDER_REVIEW", "Under Review"],
  ["APPROVED", "Approved"],
  ["ACTIVE", "Active"],
  ["REJECTED", "Rejected"],
  ["INACTIVE", "Inactive"],
];

export default function PropertiesPage() {
  const { getRouteCache, fetchWithDedup } = useAdmin();
  const initialCached = getRouteCache("properties:ALL::1");
  const [data, setData] = useState(initialCached?.data || null);
  const [status, setStatus] = useState("ALL");
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [page, setPage] = useState(1);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let active = true;
    const cacheKey = `properties:${status}:${debouncedQuery}:${page}`;
    const cached = getRouteCache(cacheKey);
    const params = new URLSearchParams({
      status,
      q: debouncedQuery,
      page: String(page),
      limit: "20",
    });

    const fetchTimer = setTimeout(() => {
      if (!active) return;
      if (cached?.data) {
        setData(cached.data);
        setError("");
      }
      if (cached?.isFresh) {
        setFetching(false);
        return;
      }
      setFetching(true);

      fetchWithDedup(cacheKey, async () => {
        const response = await fetch(`/api/admin/properties?${params}`, { credentials: "include" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Failed to load properties");
        return result;
      })
        .then((result) => {
          if (active && result) {
            setData(result);
            setError("");
          }
        })
        .catch((reason) => {
          if (active) setError(reason.message);
        })
        .finally(() => {
          if (active) setFetching(false);
        });
    }, 0);

    return () => {
      active = false;
      clearTimeout(fetchTimer);
    };
  }, [status, debouncedQuery, page, getRouteCache, fetchWithDedup]);

  if (error) return <p className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>;
  if (!data) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-gray-200" />
        <div className="h-96 animate-pulse rounded-2xl border border-gray-200 bg-white" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-extrabold text-gray-950">Properties</h2>
          <p className="mt-1 text-sm text-gray-500">
            Review and manage every listing across Yourdreamland.{" "}
            <span className="font-semibold text-gray-700">{data.total ?? data.listings.length} matching</span>
          </p>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search property, owner, city..."
            className="rounded-xl border border-gray-200 bg-white pl-9 pr-4 py-2.5 text-sm text-gray-800 outline-none shadow-sm transition focus:border-green-700 focus:ring-2 focus:ring-green-100"
          />
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4 overflow-x-auto pb-2">
        <div className="flex gap-2">
          {filters.map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setStatus(value);
                setPage(1);
              }}
              className={`whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold transition duration-150 ${
                status === value
                  ? "bg-green-700 text-white shadow-sm"
                  : "border border-gray-200 bg-white text-gray-700 hover:border-green-600 hover:text-green-700"
              }`}
            >
              {label} {value !== "ALL" && `(${data.counts?.[value] || 0})`}
            </button>
          ))}
        </div>
        {fetching && <span className="text-xs font-semibold text-gray-400 shrink-0">Updating…</span>}
      </div>

      <div className={`mt-4 overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm transition-opacity ${fetching ? "opacity-75" : ""}`}>
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-gray-500 border-b border-gray-200">
            <tr>
              <th className="p-4">Property</th>
              <th className="p-4">Owner</th>
              <th className="p-4">Location</th>
              <th className="p-4">Price</th>
              <th className="p-4">Status</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>
          <tbody>
            {data.listings.map((listing) => (
              <tr key={listing.id} className="border-t border-gray-100 hover:bg-slate-50/60 transition">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    {listing.photos?.[0]?.url ? (
                      <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-xl border border-gray-100">
                        <OptimizedImage
                          src={listing.photos[0].url}
                          alt={listing.title}
                          fill
                          loading="lazy"
                          optimizeWidth={160}
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="grid h-12 w-16 shrink-0 place-items-center rounded-xl bg-gray-100 text-[10px] text-gray-400">
                        No photo
                      </div>
                    )}
                    <span className="font-bold text-gray-900 line-clamp-1">{listing.title}</span>
                  </div>
                </td>
                <td className="p-4">
                  <span className="font-semibold text-gray-800">{listing.owner?.name}</span>
                  <br />
                  <span className="text-xs text-gray-500">{listing.owner?.email}</span>
                </td>
                <td className="p-4 text-gray-600">{listing.area}, {listing.city}</td>
                <td className="p-4 font-bold text-gray-900">₹{Number(listing.price).toLocaleString("en-IN")}</td>
                <td className="p-4"><StatusBadge status={listing.status} /></td>
                <td className="p-4">
                  <Link href={`/admin/properties/${listing.id}`} className="font-bold text-green-700 hover:text-green-900 hover:underline">
                    Review →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data.listings.length && <p className="p-10 text-center text-sm text-gray-400">No properties found.</p>}
      </div>

      {(data.totalPages || 1) > 1 && (
        <div className="mt-4 flex items-center justify-between text-xs text-gray-600">
          <span>
            Page <strong>{data.page}</strong> of <strong>{data.totalPages}</strong>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || fetching}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-gray-200 bg-white px-3 py-1.5 font-semibold disabled:opacity-50"
            >
              <ChevronLeft size={14} /> Prev
            </button>
            <button
              type="button"
              disabled={page >= data.totalPages || fetching}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 rounded-xl border border-gray-200 bg-white px-3 py-1.5 font-semibold disabled:opacity-50"
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
