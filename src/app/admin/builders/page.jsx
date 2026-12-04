"use client";

import { useEffect, useState, useMemo } from "react";
import {
  HardHat,
  Plus,
  Edit2,
  Trash2,
  Search,
  CheckCircle2,
  AlertTriangle,
  Building2,
  MapPin,
  Sparkles,
} from "lucide-react";

export default function AdminBuildersPage() {
  const [builders, setBuilders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBuilder, setEditingBuilder] = useState(null);
  const [form, setForm] = useState({
    name: "",
    projects: "20+ Projects",
    description: "Premium developments across Delhi NCR",
    initial: "",
    city: "Delhi NCR",
  });
  const [saving, setSaving] = useState(false);

  const fetchBuilders = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/builders", { credentials: "include" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setBuilders(data.builders || []);
    } catch (e) {
      setError(e.message || "Failed to load builders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBuilders();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const filteredBuilders = useMemo(() => {
    if (!search.trim()) return builders;
    const q = search.toLowerCase();
    return builders.filter(
      (b) =>
        b.name?.toLowerCase().includes(q) ||
        b.city?.toLowerCase().includes(q) ||
        b.description?.toLowerCase().includes(q)
    );
  }, [builders, search]);

  const openAddModal = () => {
    setEditingBuilder(null);
    setForm({
      name: "",
      projects: "20+ Projects",
      description: "Premium developments across Delhi NCR",
      initial: "",
      city: "Delhi NCR",
    });
    setModalOpen(true);
  };

  const openEditModal = (b) => {
    setEditingBuilder(b);
    setForm({
      name: b.name,
      projects: b.projects,
      description: b.description,
      initial: b.initial,
      city: b.city,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return alert("Builder name is required");

    setSaving(true);
    try {
      const isEdit = Boolean(editingBuilder);
      const res = await fetch("/api/admin/builders", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(isEdit ? { id: editingBuilder.id, ...form } : form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccess(isEdit ? "Builder updated successfully!" : "Builder added successfully!");
      setTimeout(() => setSuccess(""), 3000);
      setModalOpen(false);
      if (data?.builder) {
        setBuilders((prev) =>
          isEdit ? prev.map((item) => (item.id === editingBuilder.id ? data.builder : item)) : [data.builder, ...prev]
        );
      } else {
        fetchBuilders();
      }
    } catch (err) {
      alert(err.message || "Action failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (b) => {
    if (!confirm(`Move "${b.name}" to Recycle Bin? (Super admin can restore or permanently delete it later)`)) return;

    try {
      const res = await fetch(`/api/admin/builders?id=${encodeURIComponent(b.id)}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccess(`"${b.name}" moved to Recycle Bin.`);
      setTimeout(() => setSuccess(""), 3000);
      setBuilders((prev) => prev.filter((item) => item.id !== b.id));
    } catch (err) {
      alert(err.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-red-100 text-[#c41920] px-3 py-1 text-xs font-bold uppercase tracking-wider mb-2">
            <HardHat size={14} /> Super Admin Control
          </div>
          <h1 className="font-display text-3xl font-bold text-gray-900">Manage Popular Builders</h1>
          <p className="mt-1 text-sm text-gray-500">
            Add, update, or remove builders shown on the homepage Popular Builders section.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 rounded-xl bg-[#c41920] px-5 py-3 text-xs font-bold text-white shadow-md hover:bg-[#8e1016] transition cursor-pointer"
        >
          <Plus size={16} /> Add New Builder
        </button>
      </div>

      {success && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm font-semibold text-emerald-800">
          <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 p-4 text-sm font-semibold text-red-800">
          <AlertTriangle size={18} className="text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
        <Search size={18} className="absolute left-7 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search builders by brand name, city, or description..."
          className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-4 py-2.5 text-sm text-gray-800 outline-none focus:border-[#c41920] focus:bg-white focus:ring-2 focus:ring-[#fecdd3]"
        />
      </div>

      {/* Builders Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {loading ? (
          <div className="col-span-full py-16 text-center text-sm font-semibold text-gray-400">
            Loading builders...
          </div>
        ) : filteredBuilders.length === 0 ? (
          <div className="col-span-full py-16 text-center text-sm text-gray-500">
            No builders found. Click &quot;Add New Builder&quot; to create one.
          </div>
        ) : (
          filteredBuilders.map((b) => (
            <div
              key={b.id}
              className="relative flex flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 font-display text-base font-black text-[#c41920] border border-red-100">
                  {b.initial || b.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEditModal(b)}
                    className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                    title="Edit Builder"
                  >
                    <Edit2 size={15} />
                  </button>
                  <button
                    onClick={() => handleDelete(b)}
                    className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                    title="Move to Recycle Bin"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <h3 className="mt-4 font-display text-lg font-bold text-gray-900">{b.name}</h3>
              <p className="mt-1 text-xs font-semibold text-[#c41920]">{b.projects}</p>
              <p className="mt-2 text-xs text-gray-500 line-clamp-2 leading-relaxed">
                {b.description}
              </p>

              <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
                <span className="flex items-center gap-1">
                  <MapPin size={11} className="text-[#c41920]" />
                  {b.city}
                </span>
                <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-bold">
                  Active
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Builder Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <h3 className="font-display text-xl font-bold text-gray-900 mb-4">
              {editingBuilder ? `Edit Builder: ${editingBuilder.name}` : "Add New Builder"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Builder Name *</label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Godrej Properties, DLF, etc."
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm outline-none focus:border-[#c41920]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Projects Count</label>
                  <input
                    type="text"
                    value={form.projects}
                    onChange={(e) => setForm({ ...form, projects: e.target.value })}
                    placeholder="e.g. 25+ Projects"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm outline-none focus:border-[#c41920]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Badge Initial</label>
                  <input
                    type="text"
                    value={form.initial}
                    onChange={(e) => setForm({ ...form, initial: e.target.value })}
                    placeholder="e.g. GP, DLF, M3M"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm outline-none focus:border-[#c41920]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Region / City</label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="e.g. Delhi NCR, Gurugram, etc."
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm outline-none focus:border-[#c41920]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Short Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="e.g. Trusted luxury homes across Delhi NCR"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm outline-none focus:border-[#c41920]"
                />
              </div>

              <div className="mt-6 flex justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl bg-gray-100 px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#c41920] px-5 py-2 text-xs font-bold text-white hover:bg-[#8e1016] disabled:opacity-50 cursor-pointer"
                >
                  {saving ? "Saving..." : editingBuilder ? "Update Builder" : "Save Builder"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
