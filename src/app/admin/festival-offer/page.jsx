"use client";

import { useEffect, useState } from "react";
import {
  Sparkles,
  Save,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Eye,
  RotateCcw,
} from "lucide-react";

export default function AdminFestivalOfferPage() {
  const [offer, setOffer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const fetchOffer = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/festival-offer", { credentials: "include" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setOffer(data.offer || {});
    } catch (err) {
      setError(err.message || "Failed to load offer");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOffer();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    setError("");

    try {
      const res = await fetch("/api/admin/festival-offer", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(offer),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setOffer(data.offer);
      setMsg("Festival Offer updated successfully! Live on homepage.");
      setTimeout(() => setMsg(""), 4000);
    } catch (err) {
      setError(err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteOffer = async () => {
    if (!confirm("Move Festival Offer to Recycle Bin? It will be hidden from the homepage.")) return;

    try {
      const res = await fetch("/api/admin/festival-offer", {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setMsg("Festival offer moved to Recycle Bin.");
      setOffer((prev) => (prev ? { ...prev, isActive: false } : prev));
    } catch (err) {
      setError(err.message || "Delete failed");
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-sm font-semibold text-gray-400">Loading festival offer settings...</div>;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-red-100 text-[#c41920] px-3 py-1 text-xs font-bold uppercase tracking-wider mb-2">
            <Sparkles size={14} /> Super Admin Control
          </div>
          <h1 className="font-display text-3xl font-bold text-gray-900">Manage Festival Offer Banner</h1>
          <p className="mt-1 text-sm text-gray-500">
            Control the live headline, year, discount badges, and background image on the homepage.
          </p>
        </div>

        <button
          onClick={handleDeleteOffer}
          className="inline-flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-2 text-xs font-bold text-[#c41920] hover:bg-[#c41920] hover:text-white transition cursor-pointer"
        >
          <Trash2 size={15} /> Move to Recycle Bin
        </button>
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm font-semibold text-emerald-800">
          <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 p-4 text-sm font-semibold text-red-800">
          <AlertTriangle size={18} className="text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Settings Form */}
      <form onSubmit={handleSave} className="rounded-3xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Banner Tag</label>
            <input
              type="text"
              value={offer.tag || ""}
              onChange={(e) => setOffer({ ...offer, tag: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#c41920]"
              placeholder="e.g. Exclusive Festival Offer 2026"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Offer Year</label>
            <input
              type="text"
              value={offer.year || ""}
              onChange={(e) => setOffer({ ...offer, year: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#c41920]"
              placeholder="e.g. 2026"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-gray-700 mb-1">Main Heading</label>
            <input
              type="text"
              value={offer.heading || ""}
              onChange={(e) => setOffer({ ...offer, heading: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#c41920]"
              placeholder="e.g. Best Festival Offer in 2026"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-gray-700 mb-1">Subheading</label>
            <input
              type="text"
              value={offer.subheading || ""}
              onChange={(e) => setOffer({ ...offer, subheading: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#c41920]"
              placeholder="e.g. Limited Period Luxury Deals"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-gray-700 mb-1">Description</label>
            <textarea
              rows={3}
              value={offer.description || ""}
              onChange={(e) => setOffer({ ...offer, description: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#c41920]"
              placeholder="e.g. Unlock exclusive festive offers on premium apartments..."
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Special Offers Badge</label>
            <input
              type="text"
              value={offer.offerBadge || ""}
              onChange={(e) => setOffer({ ...offer, offerBadge: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#c41920]"
              placeholder="e.g. Exclusive"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Premium Projects Count</label>
            <input
              type="text"
              value={offer.projectCount || ""}
              onChange={(e) => setOffer({ ...offer, projectCount: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#c41920]"
              placeholder="e.g. 100+"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Availability Status</label>
            <input
              type="text"
              value={offer.availability || ""}
              onChange={(e) => setOffer({ ...offer, availability: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#c41920]"
              placeholder="e.g. Limited"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Contact Phone</label>
            <input
              type="text"
              value={offer.advicePhone || ""}
              onChange={(e) => setOffer({ ...offer, advicePhone: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#c41920]"
              placeholder="e.g. +91 99999 99999"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-gray-700 mb-1">Background Image URL</label>
            <input
              type="url"
              value={offer.bgImage || ""}
              onChange={(e) => setOffer({ ...offer, bgImage: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#c41920]"
              placeholder="https://..."
            />
          </div>

          <div className="sm:col-span-2 flex items-center gap-3 pt-2">
            <input
              type="checkbox"
              id="isActive"
              checked={offer.isActive !== false}
              onChange={(e) => setOffer({ ...offer, isActive: e.target.checked })}
              className="h-4 w-4 rounded text-[#c41920] focus:ring-[#c41920]"
            />
            <label htmlFor="isActive" className="text-sm font-semibold text-gray-800 cursor-pointer">
              Show this Festival Offer section on homepage
            </label>
          </div>
        </div>

        <div className="pt-5 border-t border-gray-100 flex justify-end gap-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#c41920] px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-[#8e1016] transition cursor-pointer disabled:opacity-50"
          >
            <Save size={16} />
            <span>{saving ? "Saving..." : "Save Changes"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
