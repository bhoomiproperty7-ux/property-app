"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useAdmin } from "@/components/AdminContext";

const labels = {
  AADHAAR: "Aadhaar Card",
  PAN: "PAN Card",
  ADDRESS_PROOF: "Address Proof",
  ID_PROOF: "ID Proof",
  OTHER: "Other",
};

export default function DocumentsPage() {
  const { invalidateDashboardCache, getRouteCache, setRouteCache, invalidateRouteCache, fetchWithDedup } = useAdmin();
  const [filterStatus, setFilterStatus] = useState(() => {
    if (typeof window !== "undefined") {
      const st = new URLSearchParams(window.location.search).get("status");
      if (st && ["PENDING", "VERIFIED", "REJECTED"].includes(st)) return st;
    }
    return "ALL";
  });
  const [userIdFilter] = useState(() =>
    typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("userId") || "" : "",
  );
  const [page, setPage] = useState(1);
  const initialDocCache = getRouteCache(`documents:${filterStatus}:${userIdFilter}:1`)?.data;
  const [documents, setDocuments] = useState(initialDocCache?.documents || null);
  const [counts, setCounts] = useState(initialDocCache?.counts || { ALL: 0, PENDING: 0, VERIFIED: 0, REJECTED: 0 });
  const [totalPages, setTotalPages] = useState(initialDocCache?.totalPages || 1);
  const [fetching, setFetching] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const cacheKey = `documents:${filterStatus}:${userIdFilter}:${page}`;
    const cached = getRouteCache(cacheKey);
    const params = new URLSearchParams({
      status: filterStatus,
      page: String(page),
      limit: "25",
    });
    if (userIdFilter) params.set("userId", userIdFilter);

    const t = setTimeout(() => {
      if (!active) return;
      if (cached?.data) {
        setDocuments(cached.data.documents || []);
        if (cached.data.counts) setCounts(cached.data.counts);
        setTotalPages(cached.data.totalPages || 1);
        setError("");
      }
      if (cached?.isFresh) {
        setFetching(false);
        return;
      }
      setFetching(true);

      fetchWithDedup(cacheKey, async () => {
        const response = await fetch(`/api/admin/documents?${params}`, { credentials: "include" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Failed to load documents");
        return data;
      })
        .then((data) => {
          if (active && data) {
            setDocuments(data.documents || []);
            if (data.counts) setCounts(data.counts);
            setTotalPages(data.totalPages || 1);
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
      clearTimeout(t);
    };
  }, [filterStatus, userIdFilter, page, getRouteCache, fetchWithDedup]);

  async function update(id, status) {
    if (busyId) return;
    const reason =
      status === "REJECTED"
        ? window.prompt("Please enter a rejection reason:", "Please upload a clearer copy of this document.")
        : undefined;
    if (status === "REJECTED" && !reason?.trim()) return;

    setBusyId(id);
    setError("");
    try {
      const response = await fetch(`/api/admin/documents/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status, reason }),
      });
      const data = await response.json();
      if (!response.ok) return setError(data.error || "Update failed");

      const updatedDoc = data.document;
      setDocuments((prev) => {
        if (!prev) return prev;
        const oldDoc = prev.find((d) => d.id === id);
        if (oldDoc && oldDoc.verificationStatus !== status) {
          setCounts((c) => ({
            ...c,
            [oldDoc.verificationStatus]: Math.max(0, (c[oldDoc.verificationStatus] || 0) - 1),
            [status]: (c[status] || 0) + 1,
          }));
        }
        if (filterStatus !== "ALL" && status !== filterStatus) {
          return prev.filter((d) => d.id !== id);
        }
        return prev.map((d) =>
          d.id === id
            ? {
                ...d,
                ...(updatedDoc || {}),
                verificationStatus: status,
                rejectionReason: status === "REJECTED" ? reason : null,
              }
            : d,
        );
      });
      invalidateRouteCache("documents:");
      invalidateRouteCache("users:");
      invalidateDashboardCache();
      setRouteCache(`documents:${filterStatus}:${userIdFilter}:${page}`, {
        documents: (documents || []).filter((d) => filterStatus === "ALL" || d.id !== id || status === filterStatus).map((d) =>
          d.id === id ? { ...d, ...(updatedDoc || {}), verificationStatus: status, rejectionReason: status === "REJECTED" ? reason : null } : d,
        ),
        counts,
        totalPages,
      });
    } catch (err) {
      setError(err.message || "Update failed");
    } finally {
      setBusyId(null);
    }
  }

  if (error) return <p className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>;
  if (!documents) {
    return (
      <div className="space-y-4">
        <div className="h-9 w-56 animate-pulse rounded-xl bg-gray-200" />
        <div className="h-80 animate-pulse rounded-2xl border border-gray-100 bg-white" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="mb-1 font-display text-3xl text-gray-950">User Documents</h2>
          <p className="text-sm text-slate-500">Review pending, verified and rejected documents uploaded by users.</p>
        </div>
        {fetching && <span className="text-xs font-semibold text-gray-400">Updating…</span>}
      </div>

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {["ALL", "PENDING", "VERIFIED", "REJECTED"].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => {
              setFilterStatus(st);
              setPage(1);
            }}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              filterStatus === st
                ? "bg-[#c41920] text-white shadow-sm"
                : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            {st} ({counts[st] || 0})
          </button>
        ))}
      </div>

      <section className={`overflow-x-auto rounded-2xl border border-gray-100 bg-white transition-opacity ${fetching ? "opacity-75" : ""}`}>
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-4">User</th>
              <th className="p-4">Document</th>
              <th className="p-4">Uploaded</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {documents.map((document) => {
              const rowBusy = busyId === document.id;
              return (
                <tr key={document.id} className="border-t border-slate-100">
                  <td className="p-4">
                    <strong>{document.user?.name}</strong>
                    <br />
                    <span className="text-xs text-slate-500">
                      {document.user?.email} · {document.user?.phone}
                    </span>
                  </td>
                  <td className="p-4">
                    {labels[document.documentType] || document.documentType}
                    <br />
                    <span className="text-xs text-slate-500">{document.originalName}</span>
                  </td>
                  <td className="p-4 text-slate-500">{new Date(document.uploadedAt).toLocaleString("en-IN")}</td>
                  <td className="p-4 font-semibold">{document.verificationStatus}</td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={document.cloudinaryUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold"
                      >
                        View
                      </a>
                      <button
                        type="button"
                        disabled={rowBusy}
                        onClick={() => update(document.id, "VERIFIED")}
                        className="rounded-lg bg-green-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                      >
                        {rowBusy ? "Saving…" : "Verify"}
                      </button>
                      <button
                        type="button"
                        disabled={rowBusy}
                        onClick={() => update(document.id, "REJECTED")}
                        className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!documents.length && <p className="p-10 text-center text-sm text-slate-500">No documents found.</p>}
      </section>

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-xs text-gray-600">
          <span>
            Page <strong>{page}</strong> of <strong>{totalPages}</strong>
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
              disabled={page >= totalPages || fetching}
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
