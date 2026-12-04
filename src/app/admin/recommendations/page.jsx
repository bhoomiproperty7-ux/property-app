"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  Sparkles,
  Plus,
  Trash2,
  Search,
  Building,
  Home,
  MapPin,
  Check,
  CheckCircle2,
  Copy,
  Layers,
  ArrowRight,
  ExternalLink,
  Info,
  X,
  AlertTriangle,
} from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import { formatPrice } from "@/lib/formatters";

export default function ManageRecommendationsPage() {
  const [sections, setSections] = useState([]);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Create form state
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [copiedId, setCopiedId] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/homepage", { credentials: "include" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load recommendation blocks");
      setSections(data.sections || []);
      setListings(data.listings || []);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleCopy = (id) => {
    navigator.clipboard.writeText(id).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  const toggleSelectListing = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleCreateSection = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      alert("Please provide a title for the recommendation block.");
      return;
    }
    if (selectedIds.length === 0) {
      alert("Please select at least one property to include in this block.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/admin/homepage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          title: title.trim(),
          subtitle: subtitle.trim(),
          listingIds: selectedIds,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create recommendation block");

      setSuccess("Recommendation block created successfully!");
      setTitle("");
      setSubtitle("");
      setSelectedIds([]);
      if (data?.section) {
        setSections((prev) => [...prev, data.section]);
      } else {
        loadData();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSection = async (sectionId, sectionTitle) => {
    if (!confirm(`Delete recommendation block "${sectionTitle}"? It will stop showing on the homepage.`)) return;

    try {
      const res = await fetch("/api/admin/homepage", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ sectionId }),
      });
      if (!res.ok) throw new Error("Failed to delete section");
      setSections((prev) => prev.filter((s) => s.id !== sectionId));
      setSuccess(`Section "${sectionTitle}" removed.`);
    } catch (err) {
      alert(err.message);
    }
  };

  // Filter listings
  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      if (typeFilter !== "ALL" && item.propertyType !== typeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const text = `${item.title} ${item.city} ${item.area} ${item.id}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [listings, typeFilter, searchQuery]);

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-red-50 border border-red-100 px-3 py-1 text-xs font-bold text-[#c41920] mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Homepage Curation</span>
          </div>
          <h2 className="font-display text-3xl font-extrabold text-gray-950">
            Recommended Properties Management
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Control which verified properties are showcased in the &ldquo;Recommended Properties&rdquo; carousel and custom blocks on the homepage.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm font-semibold text-red-700 flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm font-semibold text-emerald-800 flex items-center gap-3">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Main Grid: Left = Create Block, Right = Live Sections */}
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* Left: Available Listings & Selection */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
              <div>
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Building className="h-5 w-5 text-[#c41920]" />
                  Select Properties to Recommend
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Click on any property card below to add it to your new recommendation block.
                </p>
              </div>

              {/* Selected Count Badge */}
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-red-50 border border-red-200 px-3 py-1 text-xs font-bold text-[#c41920]">
                  {selectedIds.length} Selected
                </span>
                {selectedIds.length > 0 && (
                  <button
                    onClick={() => setSelectedIds([])}
                    className="text-xs text-gray-500 hover:text-red-600 underline"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Search & Filters */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[240px]">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by title, city, area or ID..."
                  className="w-full rounded-xl border border-gray-200 bg-gray-50/50 pl-10 pr-4 py-2 text-sm text-gray-900 outline-none transition focus:border-[#c41920] focus:bg-white"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                {["ALL", "HOUSE", "PLOT", "APARTMENT", "COMMERCIAL"].map((t) => (
                  <button
                    key={t}
                    onClick={() => setTypeFilter(t)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition whitespace-nowrap ${
                      typeFilter === t
                        ? "bg-[#c41920] text-white shadow-sm"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Listings Grid */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 max-h-[560px] overflow-y-auto pr-1">
              {filteredListings.map((listing) => {
                const isSelected = selectedIds.includes(listing.id);
                const photo = listing.photos?.[0]?.url;
                return (
                  <div
                    key={listing.id}
                    onClick={() => toggleSelectListing(listing.id)}
                    className={`group relative rounded-xl border p-3.5 transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? "border-[#c41920] bg-red-50/30 ring-2 ring-[#c41920]/20 shadow-sm"
                        : "border-gray-100 bg-white hover:border-gray-300 hover:shadow-sm"
                    }`}
                  >
                    <div>
                      {/* Thumbnail & Select Checkbox */}
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-gray-100 mb-3">
                        {photo ? (
                          <img
                            src={photo}
                            alt={listing.title}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                            No photo
                          </div>
                        )}

                        <div className="absolute top-2 right-2">
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-full transition-all shadow-sm ${
                              isSelected
                                ? "bg-[#c41920] text-white"
                                : "bg-white/90 text-gray-400 border border-gray-200"
                            }`}
                          >
                            <Check size={14} className={isSelected ? "stroke-[3]" : "opacity-0"} />
                          </span>
                        </div>

                        <div className="absolute bottom-2 left-2">
                          <span className="rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                            {listing.propertyType}
                          </span>
                        </div>
                      </div>

                      <h4 className="font-bold text-gray-900 text-sm line-clamp-1 group-hover:text-[#c41920] transition-colors">
                        {listing.title}
                      </h4>
                      <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                        <MapPin size={12} className="text-[#c41920]" />
                        <span>{listing.area}, {listing.city}</span>
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-2 text-xs">
                      <span className="font-bold text-gray-900">
                        {formatPrice(listing.price, listing.purpose)}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopy(listing.id);
                        }}
                        className="text-[11px] text-gray-400 hover:text-gray-700 flex items-center gap-1"
                        title="Copy Listing ID"
                      >
                        {copiedId === listing.id ? <Check size={12} className="text-green-600" /> : <Copy size={12} />}
                        <span>{copiedId === listing.id ? "Copied" : "ID"}</span>
                      </button>
                    </div>
                  </div>
                );
              })}

              {!filteredListings.length && (
                <div className="col-span-full py-12 text-center text-sm text-gray-400">
                  No verified properties found matching your criteria.
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Sidebar: Create New Block Form & Live Sections List */}
        <div className="space-y-6">
          {/* Create Block Form */}
          <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2 mb-4">
              <Plus className="h-4 w-4 text-[#c41920]" />
              Create Recommendation Block
            </h3>

            <form onSubmit={handleCreateSection} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">
                  Block Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Recommended Properties"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none transition focus:border-[#c41920]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">
                  Subtitle (Optional)
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="e.g. Hand-picked premium verified listings"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none transition focus:border-[#c41920]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-gray-700">
                    Selected Properties ({selectedIds.length})
                  </label>
                </div>
                <div className="rounded-xl border border-gray-200 bg-gray-50/50 p-3 min-h-[60px] max-h-[120px] overflow-y-auto">
                  {selectedIds.length === 0 ? (
                    <p className="text-xs text-gray-400">Select properties from the left panel to include.</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {selectedIds.map((id) => (
                        <span
                          key={id}
                          className="inline-flex items-center gap-1 rounded-lg bg-white border border-gray-200 px-2 py-0.5 text-[11px] font-semibold text-gray-800 shadow-2xs"
                        >
                          <span className="max-w-[80px] truncate">{id}</span>
                          <button
                            type="button"
                            onClick={() => toggleSelectListing(id)}
                            className="text-gray-400 hover:text-red-600"
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={saving || selectedIds.length === 0}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#c41920] px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#a51319] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? "Publishing Block..." : "Publish to Homepage"}
              </button>
            </form>
          </section>

          {/* Active Recommendation Blocks */}
          <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2 mb-4">
              <Layers className="h-4 w-4 text-[#c41920]" />
              Active Homepage Blocks ({sections.length})
            </h3>

            {loading ? (
              <p className="text-xs text-gray-500 py-4 text-center">Loading sections...</p>
            ) : sections.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-200 p-5 text-center text-xs text-gray-400">
                No custom recommendation blocks published yet. The homepage will default to recent verified properties.
              </div>
            ) : (
              <div className="space-y-3">
                {sections.map((sec) => (
                  <div
                    key={sec.id}
                    className="rounded-xl border border-gray-100 bg-gray-50/50 p-4 transition hover:border-gray-200"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="font-bold text-gray-900 text-sm">{sec.title}</h4>
                        {sec.subtitle && (
                          <p className="text-xs text-gray-500 line-clamp-1">{sec.subtitle}</p>
                        )}
                        <span className="mt-2 inline-block rounded-md bg-red-100 px-2 py-0.5 text-[10px] font-bold text-[#c41920]">
                          {sec.items?.length || 0} Properties
                        </span>
                      </div>

                      <button
                        onClick={() => handleDeleteSection(sec.id, sec.title)}
                        className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 transition"
                        title="Delete Block"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
