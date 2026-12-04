"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Home,
  Plus,
  Trash2,
  Pencil,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  X,
  Users,
  Building,
  Image as ImageIcon,
} from "lucide-react";
import defaultBhk from "@/data/bhkLifestyle.json";

export default function AdminBhkLifestylePage() {
  const [bhkList, setBhkList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    id: "",
    title: "",
    subtitle: "",
    idealFor: "",
    size: "",
    features: "",
    lifestyle: "",
    priceRange: "",
    image: "",
  });

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/bhk-lifestyle");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load BHK options");
      setBhkList(data.bhkOptions || defaultBhk);
    } catch (err) {
      setError(err.message || "Failed to fetch BHK options");
      setBhkList(defaultBhk);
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

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      id: "",
      title: "",
      subtitle: "",
      idealFor: "Couples & Families",
      size: "1,000 - 1,500 Sq.Ft.",
      features: "Spacious Living Area\nModern Kitchen\nBalcony with View",
      lifestyle: "Designed for premium modern living.",
      priceRange: "₹80 L - ₹1.5 Cr",
      image: "https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=1200&q=90",
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item.id);
    setForm({
      id: item.id,
      title: item.title || "",
      subtitle: item.subtitle || "",
      idealFor: item.idealFor || "",
      size: item.size || "",
      features: Array.isArray(item.features) ? item.features.join("\n") : (item.features || ""),
      lifestyle: item.lifestyle || "",
      priceRange: item.priceRange || "",
      image: item.image || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.id.trim() || !form.title.trim()) {
      alert("BHK Name and Title are required.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const method = editingId ? "PATCH" : "POST";
      const payload = {
        ...form,
        features: form.features.split("\n").map((f) => f.trim()).filter(Boolean),
      };

      const res = await fetch("/api/admin/bhk-lifestyle", {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save BHK option");

      setSuccess(editingId ? "BHK option updated successfully!" : "New BHK option created successfully!");
      setModalOpen(false);
      if (data?.bhk) {
        setBhkList((prev) =>
          editingId
            ? prev.map((item) => (item.id.toLowerCase() === String(editingId).toLowerCase() ? data.bhk : item))
            : [...prev, data.bhk]
        );
      } else {
        loadData();
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, title) => {
    const reason = prompt(`Delete BHK option "${id}"?\nReason (saved to Recycle Bin):`, "Deleted by Super Admin");
    if (reason === null) return;

    try {
      const res = await fetch(`/api/admin/bhk-lifestyle?id=${encodeURIComponent(id)}&reason=${encodeURIComponent(reason)}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete");

      setSuccess(`BHK "${id}" moved to Recycle Bin.`);
      setBhkList((prev) => prev.filter((item) => item.id.toLowerCase() !== String(id).toLowerCase()));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-red-50 border border-red-100 px-3 py-1 text-xs font-bold text-[#c41920] mb-2">
            <Home className="h-3.5 w-3.5" />
            <span>Homepage BHK Discovery</span>
          </div>
          <h2 className="font-display text-3xl font-extrabold text-gray-950">
            Which BHK Suits Your Lifestyle Best?
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage the interactive BHK tabs, features, typical sizes, lifestyle blurbs, and imagery displayed on the homepage.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 rounded-xl bg-[#c41920] px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-[#a51319]"
        >
          <Plus size={16} />
          Add BHK Option
        </button>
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

      {/* Grid of BHK Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {bhkList.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-gray-100 bg-white overflow-hidden shadow-sm transition hover:shadow-md hover:border-gray-200 flex flex-col justify-between"
          >
            <div>
              {/* Photo & Badge */}
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-gray-900">
                <img
                  src={item.image || "https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=800&q=85"}
                  alt={item.title}
                  className="h-full w-full object-cover opacity-80"
                />
                <div className="absolute top-3 left-3">
                  <span className="rounded-lg bg-[#c41920] px-3 py-1 text-xs font-black text-white shadow-sm">
                    {item.id}
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3">
                  <h4 className="text-white font-bold text-base line-clamp-1">{item.title}</h4>
                  <p className="text-[#fecdd3] text-xs line-clamp-1">{item.subtitle}</p>
                </div>
              </div>

              {/* Details */}
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">Typical Size:</span>
                  <span className="font-bold text-gray-800">{item.size}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">Ideal For:</span>
                  <span className="font-semibold text-gray-800">{item.idealFor}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">Price Guidance:</span>
                  <span className="font-bold text-[#c41920]">{item.priceRange}</span>
                </div>

                {/* Features tags */}
                <div className="pt-2 border-t border-gray-100">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Key Features</p>
                  <div className="flex flex-wrap gap-1">
                    {(item.features || []).map((f, i) => (
                      <span key={i} className="rounded-md bg-gray-50 border border-gray-100 px-2 py-0.5 text-[11px] text-gray-600">
                        ✓ {f}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="p-4 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between">
              <span className="text-xs text-gray-400">Live on homepage</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => openEditModal(item)}
                  className="rounded-lg p-2 text-gray-500 hover:bg-white hover:text-gray-900 transition shadow-2xs"
                  title="Edit BHK Option"
                >
                  <Pencil size={15} />
                </button>
                <button
                  onClick={() => handleDelete(item.id, item.title)}
                  className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 transition shadow-2xs"
                  title="Move to Recycle Bin"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL: ADD / EDIT BHK */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
              <h3 className="font-bold text-lg text-gray-900">
                {editingId ? `Edit ${editingId}` : "Add New BHK Option"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">BHK Tab Name *</label>
                  <input
                    type="text"
                    required
                    disabled={Boolean(editingId)}
                    value={form.id}
                    onChange={(e) => setForm({ ...form, id: e.target.value })}
                    placeholder="e.g. 1 BHK, 2 BHK, Villa"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#c41920] disabled:bg-gray-100"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Headline Title *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Smart & Comfortable"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#c41920]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Subtitle</label>
                  <input
                    type="text"
                    value={form.subtitle}
                    onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                    placeholder="e.g. Perfect for modern individuals"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#c41920]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Ideal For</label>
                  <input
                    type="text"
                    value={form.idealFor}
                    onChange={(e) => setForm({ ...form, idealFor: e.target.value })}
                    placeholder="e.g. Singles & Young Professionals"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#c41920]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Typical Size</label>
                  <input
                    type="text"
                    value={form.size}
                    onChange={(e) => setForm({ ...form, size: e.target.value })}
                    placeholder="e.g. 500 - 800 Sq.Ft."
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#c41920]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Price Guidance</label>
                  <input
                    type="text"
                    value={form.priceRange}
                    onChange={(e) => setForm({ ...form, priceRange: e.target.value })}
                    placeholder="e.g. ₹40 L - ₹75 L"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#c41920]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Banner Image URL</label>
                <input
                  type="text"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#c41920]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Lifestyle Perspective Note</label>
                <textarea
                  rows={2}
                  value={form.lifestyle}
                  onChange={(e) => setForm({ ...form, lifestyle: e.target.value })}
                  placeholder="Write a short paragraph about how living in this BHK fits their lifestyle..."
                  className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-[#c41920]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Key Features (One feature per line)</label>
                <textarea
                  rows={3}
                  value={form.features}
                  onChange={(e) => setForm({ ...form, features: e.target.value })}
                  placeholder="Efficient use of space&#10;Lower maintenance&#10;Modern lifestyle"
                  className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-[#c41920]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-bold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-[#c41920] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#a51319] shadow-md"
                >
                  {submitting ? "Saving..." : editingId ? "Update BHK" : "Add BHK"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
