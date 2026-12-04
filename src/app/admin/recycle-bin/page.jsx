"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Trash2,
  RotateCcw,
  Search,
  Building,
  Home,
  Users,
  HardHat,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import { useAdmin } from "@/components/AdminContext";

const TABS = [
  { id: "ALL", label: "All Items", icon: Trash2 },
  { id: "HOUSES", label: "Houses", icon: Home },
  { id: "PROPERTIES", label: "Other Properties", icon: Building },
  { id: "USERS", label: "Users & Accounts", icon: Users },
  { id: "BUILDERS", label: "Builders", icon: HardHat },
  { id: "TESTIMONIALS", label: "Testimonials", icon: Sparkles },
  { id: "BHK_LIFESTYLE", label: "BHK Lifestyle", icon: Home },
  { id: "FESTIVAL", label: "Festival Offers", icon: Sparkles },
];

export default function AdminRecycleBinPage() {
  const { adjustCount, invalidateDashboardCache, getRouteCache, setRouteCache, invalidateRouteCache, fetchWithDedup } = useAdmin();
  const cachedInit = getRouteCache("recycle-bin")?.data;
  const [items, setItems] = useState(cachedInit || []);
  const [loading, setLoading] = useState(!cachedInit);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [actionBusy, setActionBusy] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [metaLoading, setMetaLoading] = useState(false);
  const [showMetadata, setShowMetadata] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    let active = true;
    const cached = getRouteCache("recycle-bin");
    const timer = setTimeout(() => {
      if (!active) return;
      if (cached?.data) {
        setItems(cached.data);
        setLoading(false);
        if (cached.isFresh) return;
      }
      fetchWithDedup("recycle-bin", async () => {
        const res = await fetch("/api/admin/recycle-bin", { credentials: "include" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load recycle bin");
        return data.items || [];
      })
        .then((nextItems) => {
          if (active && nextItems) setItems(nextItems);
        })
        .catch((err) => {
          if (active && !cached?.data) setError(err.message || "Something went wrong loading the recycle bin.");
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [getRouteCache, fetchWithDedup]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (activeTab === "HOUSES" && item.type !== "HOUSE") return false;
      if (activeTab === "PROPERTIES" && item.type !== "PROPERTY") return false;
      if (activeTab === "USERS" && item.type !== "USER") return false;
      if (activeTab === "BUILDERS" && item.type !== "BUILDER") return false;
      if (activeTab === "TESTIMONIALS" && item.type !== "TESTIMONIAL") return false;
      if (activeTab === "BHK_LIFESTYLE" && item.type !== "BHK_LIFESTYLE") return false;
      if (activeTab === "FESTIVAL" && item.type !== "FESTIVAL_OFFER") return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = (item.title || "").toLowerCase().includes(q);
        const subMatch = (item.subtitle || "").toLowerCase().includes(q);
        const noteMatch = (item.note || "").toLowerCase().includes(q);
        const adminMatch = (item.deletedBy?.name || item.deletedBy?.email || "").toLowerCase().includes(q);
        const cityMatch = (item.searchCity || item.metaData?.city || "").toLowerCase().includes(q);
        if (!titleMatch && !subMatch && !noteMatch && !adminMatch && !cityMatch) {
          return false;
        }
      }

      return true;
    });
  }, [items, activeTab, searchQuery]);

  const counts = useMemo(() => {
    return {
      all: items.length,
      houses: items.filter((i) => i.type === "HOUSE").length,
      properties: items.filter((i) => i.type === "PROPERTY").length,
      users: items.filter((i) => i.type === "USER").length,
      builders: items.filter((i) => i.type === "BUILDER").length,
      testimonials: items.filter((i) => i.type === "TESTIMONIAL").length,
      bhkLifestyle: items.filter((i) => i.type === "BHK_LIFESTYLE").length,
      festival: items.filter((i) => i.type === "FESTIVAL_OFFER").length,
    };
  }, [items]);

  const openMetadataModal = async (item) => {
    setSelectedItem(item);
    setShowMetadata(true);
    if (item.metaData) return;

    setMetaLoading(true);
    try {
      const res = await fetch(
        `/api/admin/recycle-bin?id=${encodeURIComponent(item.id)}&includeMeta=1`,
        { credentials: "include" },
      );
      const data = await res.json();
      if (res.ok && data.metaData) {
        setSelectedItem((curr) => (curr?.id === item.id ? { ...curr, metaData: data.metaData } : curr));
        setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, metaData: data.metaData } : x)));
      }
    } catch {}
    finally {
      setMetaLoading(false);
    }
  };

  // In-place optimistic/immediate row removal — NO full-table refetch!
  const handleRestore = async (item) => {
    if (actionBusy) return;
    if (!confirm(`Are you sure you want to restore "${item.title}"?`)) return;
    setActionBusy({ id: item.id, mode: "restore" });
    try {
      const res = await fetch("/api/admin/recycle-bin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id: item.id, type: item.type, action: "RESTORE" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      const remaining = items.filter((x) => x.id !== item.id);
      setItems(remaining);
      setRouteCache("recycle-bin", remaining);
      if (selectedItem?.id === item.id) {
        setShowMetadata(false);
        setSelectedItem(null);
      }
      if (item.type === "USER") adjustCount("deletedUsers", -1);
      invalidateRouteCache("properties:");
      invalidateDashboardCache();
      setSuccessMsg(data.message || `"${item.title}" restored successfully!`);
      setTimeout(() => setSuccessMsg(""), 3500);
    } catch (err) {
      alert(err.message || "Failed to restore");
    } finally {
      setActionBusy(null);
    }
  };

  const handlePermanentDelete = async (item) => {
    if (actionBusy) return;
    const confirmation = prompt(
      `⚠️ PERMANENT DELETE WARNING: This action CANNOT be undone.\nTo permanently wipe "${item.title}" forever, type DELETE below:`,
    );
    if (confirmation !== "DELETE") return;

    setActionBusy({ id: item.id, mode: "purge" });
    try {
      const res = await fetch(
        `/api/admin/recycle-bin?id=${encodeURIComponent(item.id)}&type=${encodeURIComponent(item.type)}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      const remaining = items.filter((x) => x.id !== item.id);
      setItems(remaining);
      setRouteCache("recycle-bin", remaining);
      if (selectedItem?.id === item.id) {
        setShowMetadata(false);
        setSelectedItem(null);
      }
      if (item.type === "USER") adjustCount("deletedUsers", -1);
      invalidateDashboardCache();
      setSuccessMsg(`"${item.title}" has been permanently purged.`);
      setTimeout(() => setSuccessMsg(""), 3500);
    } catch (err) {
      alert(err.message || "Failed to permanently delete");
    } finally {
      setActionBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-red-100 text-[#c41920] px-3 py-1 text-xs font-bold uppercase tracking-wider mb-2">
            <ShieldAlert size={14} /> Super Admin Only
          </div>
          <h1 className="font-display text-3xl font-bold text-gray-900">
            Recycle Bin &amp; Master Archive
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Centrally restore or permanently wipe any deleted property, house, builder, user, or festival offer with full metadata.
          </p>
        </div>

        {/* Total Badge */}
        <div className="flex items-center gap-3">
          <div className="rounded-2xl border border-red-200 bg-white px-5 py-3 shadow-sm text-center">
            <span className="block text-2xl font-black text-[#c41920]">{counts.all}</span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Archived Items</span>
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm font-semibold text-emerald-800">
          <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 p-4 text-sm font-semibold text-red-800">
          <AlertTriangle size={18} className="text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Category Tabs & Search Bar */}
      <div className="flex flex-col gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const count =
              tab.id === "ALL"
                ? counts.all
                : tab.id === "HOUSES"
                ? counts.houses
                : tab.id === "PROPERTIES"
                ? counts.properties
                : tab.id === "USERS"
                ? counts.users
                : tab.id === "BUILDERS"
                ? counts.builders
                : tab.id === "TESTIMONIALS"
                ? counts.testimonials
                : tab.id === "BHK_LIFESTYLE"
                ? counts.bhkLifestyle
                : counts.festival;

            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                  isActive
                    ? "bg-[#c41920] text-white shadow-sm"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
                <span
                  className={`ml-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    isActive ? "bg-white/25 text-white" : "bg-white text-gray-800"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Bar Input */}
        <div className="relative">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search archived items by title, city, email, phone, deleted-by admin or notes..."
            className="w-full rounded-xl border border-gray-200 bg-gray-50/60 pl-10 pr-4 py-2.5 text-sm text-gray-800 outline-none transition focus:border-[#c41920] focus:bg-white focus:ring-2 focus:ring-[#fecdd3]"
          />
        </div>
      </div>

      {/* Main Table / List View */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-[11px] font-bold uppercase tracking-wider text-gray-500">
              <tr>
                <th className="p-4">Type</th>
                <th className="p-4">Archived Item Details</th>
                <th className="p-4">Deleted By (Admin)</th>
                <th className="p-4">Deleted Time</th>
                <th className="p-4">Deletion Note</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                [1, 2, 3, 4].map((idx) => (
                  <tr key={idx}>
                    <td colSpan={6} className="p-4">
                      <div className="h-10 animate-pulse rounded-xl bg-gray-100" />
                    </td>
                  </tr>
                ))
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center">
                    <Trash2 size={36} className="mx-auto text-gray-300 mb-2" />
                    <p className="text-base font-bold text-gray-700">Recycle Bin is empty</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {searchQuery ? "No matching archived items found." : "No deleted items currently in recycle bin."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const isRestoring = actionBusy?.id === item.id && actionBusy?.mode === "restore";
                  const isPurging = actionBusy?.id === item.id && actionBusy?.mode === "purge";
                  const rowBusy = actionBusy?.id === item.id;
                  const typeBadgeColor =
                    item.type === "HOUSE"
                      ? "bg-amber-100 text-amber-800 border-amber-200"
                      : item.type === "PROPERTY"
                      ? "bg-blue-100 text-blue-800 border-blue-200"
                      : item.type === "USER"
                      ? "bg-purple-100 text-purple-800 border-purple-200"
                      : item.type === "BUILDER"
                      ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                      : "bg-red-100 text-red-800 border-red-200";

                  return (
                    <tr key={item.id} className="hover:bg-gray-50/70 transition">
                      {/* Type Badge */}
                      <td className="p-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${typeBadgeColor}`}
                        >
                          {item.type}
                        </span>
                      </td>

                      {/* Title & Subtitle */}
                      <td className="p-4">
                        <div className="font-bold text-gray-900 line-clamp-1">{item.title}</div>
                        <div className="text-xs text-gray-500 line-clamp-1">{item.subtitle}</div>
                        <button
                          type="button"
                          onClick={() => openMetadataModal(item)}
                          className="mt-1 text-[11px] font-semibold text-[#c41920] hover:underline cursor-pointer"
                        >
                          View Full Metadata &rarr;
                        </button>
                      </td>

                      {/* Deleted By Admin */}
                      <td className="p-4">
                        <div className="font-semibold text-xs text-gray-800">
                          {item.deletedBy?.name || "Admin"}
                        </div>
                        <div className="text-[11px] text-gray-400">
                          {item.deletedBy?.email || "Super Admin"}
                        </div>
                      </td>

                      {/* Deletion Date */}
                      <td className="p-4 text-xs text-gray-600 whitespace-nowrap">
                        {item.deletedAt ? new Date(item.deletedAt).toLocaleString("en-IN") : "—"}
                      </td>

                      {/* Reason / Note */}
                      <td className="p-4 text-xs text-gray-500 max-w-[200px]">
                        <span className="italic">{item.note || "No note recorded"}</span>
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={rowBusy}
                            onClick={() => handleRestore(item)}
                            title="Restore item back to active status"
                            className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-600 hover:text-white transition disabled:opacity-50 cursor-pointer"
                          >
                            {isRestoring ? <Loader2 size={13} className="animate-spin" /> : <RotateCcw size={13} />}
                            <span>{isRestoring ? "Restoring…" : "Restore"}</span>
                          </button>

                          <button
                            type="button"
                            disabled={rowBusy}
                            onClick={() => handlePermanentDelete(item)}
                            title="Permanently erase forever"
                            className="inline-flex items-center gap-1 rounded-xl bg-red-50 border border-red-200 px-3 py-1.5 text-xs font-bold text-[#c41920] hover:bg-[#c41920] hover:text-white transition disabled:opacity-50 cursor-pointer"
                          >
                            {isPurging ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                            <span>{isPurging ? "Purging…" : "Purge"}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Metadata Detail Modal */}
      {showMetadata && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-gray-100 pb-4">
              <div>
                <span className="inline-block rounded-md bg-red-50 px-2 py-0.5 text-[10px] font-bold text-[#c41920] uppercase tracking-wider mb-1">
                  {selectedItem.type} Metadata
                </span>
                <h3 className="font-display text-xl font-bold text-gray-900">{selectedItem.title}</h3>
                <p className="text-xs text-gray-500">Deleted ID: {selectedItem.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowMetadata(false)}
                className="rounded-full bg-gray-100 p-2 text-gray-500 hover:bg-gray-200"
              >
                &times;
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="rounded-xl bg-gray-50 p-4 text-xs space-y-2">
                <p>
                  <strong>Deleted At:</strong> {new Date(selectedItem.deletedAt).toLocaleString("en-IN")}
                </p>
                <p>
                  <strong>Deleted By:</strong> {selectedItem.deletedBy?.name} ({selectedItem.deletedBy?.email})
                </p>
                <p>
                  <strong>Reason/Note:</strong> {selectedItem.note || "None"}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                  Complete Raw Metadata
                </h4>
                {metaLoading ? (
                  <div className="h-32 animate-pulse rounded-xl bg-slate-900/10" />
                ) : (
                  <pre className="max-h-64 overflow-y-auto rounded-xl bg-slate-900 p-4 text-[11px] text-emerald-400 font-mono">
                    {JSON.stringify(selectedItem.metaData || {}, null, 2)}
                  </pre>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setShowMetadata(false)}
                className="rounded-xl bg-gray-100 px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-200"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleRestore(selectedItem)}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Restore Item
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
