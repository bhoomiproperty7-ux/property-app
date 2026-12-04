"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  MessageSquareQuote,
  Plus,
  Trash2,
  Pencil,
  Star,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  X,
  User,
  Quote,
} from "lucide-react";
import defaultTestimonials from "@/data/testimonials.json";

export default function AdminTestimonialsPage() {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: "",
    role: "Property Buyer",
    location: "Delhi NCR",
    rating: 5,
    initials: "",
    text: "",
  });

  const loadTestimonials = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/testimonials");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load testimonials");
      setTestimonials(data.testimonials || defaultTestimonials);
    } catch (err) {
      setError(err.message || "Failed to fetch testimonials");
      setTestimonials(defaultTestimonials);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadTestimonials();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      name: "",
      role: "Property Buyer",
      location: "Delhi NCR",
      rating: 5,
      initials: "",
      text: "",
    });
    setModalOpen(true);
  };

  const openEditModal = (t) => {
    setEditingId(t.id);
    setForm({
      name: t.name || "",
      role: t.role || "Property Buyer",
      location: t.location || "",
      rating: t.rating || 5,
      initials: t.initials || "",
      text: t.text || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.text.trim()) {
      alert("Name and Testimonial text are required.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const method = editingId ? "PATCH" : "POST";
      const payload = editingId ? { id: editingId, ...form } : form;

      const res = await fetch("/api/admin/testimonials", {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save testimonial");

      setSuccess(editingId ? "Testimonial updated successfully!" : "Testimonial added successfully!");
      setModalOpen(false);
      if (data?.testimonial) {
        setTestimonials((prev) =>
          editingId
            ? prev.map((item) => (String(item.id) === String(editingId) ? data.testimonial : item))
            : [data.testimonial, ...prev]
        );
      } else {
        loadTestimonials();
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    const reason = prompt(`Delete testimonial for "${name}"?\nReason (saved to Recycle Bin):`, "Deleted by Super Admin");
    if (reason === null) return;

    try {
      const res = await fetch(`/api/admin/testimonials?id=${encodeURIComponent(id)}&reason=${encodeURIComponent(reason)}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete");

      setSuccess(`Testimonial by "${name}" moved to Recycle Bin.`);
      setTestimonials((prev) => prev.filter((item) => String(item.id) !== String(id)));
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
            <MessageSquareQuote className="h-3.5 w-3.5" />
            <span>Social Proof & Reviews</span>
          </div>
          <h2 className="font-display text-3xl font-extrabold text-gray-950">
            Customer Testimonials Management
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Add, update, or remove customer reviews displayed on the homepage. Any deleted review goes directly to the Recycle Bin.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 rounded-xl bg-[#c41920] px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-[#a51319]"
        >
          <Plus size={16} />
          Add Testimonial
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

      {/* Grid of Testimonials */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {testimonials.map((t) => (
          <div
            key={t.id}
            className="relative rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:border-gray-200 hover:shadow-md flex flex-col justify-between"
          >
            <div>
              {/* Header: Stars & Quote */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-1">
                  {[...Array(t.rating || 5)].map((_, i) => (
                    <Star key={i} size={14} className="fill-[#c41920] text-[#c41920]" />
                  ))}
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-50 text-[#c41920]">
                  <Quote size={14} />
                </div>
              </div>

              {/* Text */}
              <p className="text-sm text-gray-600 line-clamp-4 leading-relaxed mb-6 italic">
                &ldquo;{t.text}&rdquo;
              </p>
            </div>

            {/* Author info & Actions */}
            <div className="border-t border-gray-100 pt-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#c41920] text-xs font-bold text-white uppercase">
                  {t.initials || t.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-sm">{t.name}</h4>
                  <p className="text-xs text-gray-500">{t.role}</p>
                  <p className="text-[11px] text-gray-400 flex items-center gap-0.5 mt-0.5">
                    <MapPin size={10} /> {t.location}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => openEditModal(t)}
                  className="rounded-lg p-2 text-gray-400 hover:bg-slate-100 hover:text-gray-900 transition"
                  title="Edit Testimonial"
                >
                  <Pencil size={15} />
                </button>
                <button
                  onClick={() => handleDelete(t.id, t.name)}
                  className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 transition"
                  title="Delete to Recycle Bin"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL: ADD / EDIT */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
              <h3 className="font-bold text-lg text-gray-900">
                {editingId ? "Edit Testimonial" : "Add New Testimonial"}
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
                  <label className="text-xs font-bold text-gray-700 block mb-1">Customer Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#c41920]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Role / Designation</label>
                  <input
                    type="text"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    placeholder="e.g. Property Buyer / Investor"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#c41920]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">City / Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="e.g. Gurugram, Haryana"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#c41920]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Star Rating (1 - 5)</label>
                  <select
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#c41920]"
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>
                        {r} Stars
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Testimonial Review Text *</label>
                <textarea
                  required
                  rows={4}
                  value={form.text}
                  onChange={(e) => setForm({ ...form, text: e.target.value })}
                  placeholder="Enter what the customer said about Yourdreamland..."
                  className="w-full rounded-xl border border-gray-200 p-3.5 text-sm outline-none focus:border-[#c41920]"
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
                  {submitting ? "Saving..." : editingId ? "Update Review" : "Add Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
