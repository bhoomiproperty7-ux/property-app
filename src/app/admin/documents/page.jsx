"use client";

import { useEffect, useState } from "react";

const labels = { AADHAAR: "Aadhaar Card", PAN: "PAN Card", ADDRESS_PROOF: "Address Proof", ID_PROOF: "ID Proof", OTHER: "Other" };

export default function DocumentsPage() {
  const [documents, setDocuments] = useState(null);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [error, setError] = useState("");
  const load = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const initialStatus = urlParams.get("status");
    if (initialStatus && ["PENDING", "VERIFIED", "REJECTED"].includes(initialStatus)) {
      setFilterStatus(initialStatus);
    }
    fetch("/api/admin/documents")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        const userId = urlParams.get("userId");
        setDocuments(userId ? data.documents.filter((document) => document.user.id === userId) : data.documents);
      })
      .catch((reason) => setError(reason.message));
  };
  useEffect(() => {
    const timer = setTimeout(() => {
      load();
    }, 0);
    return () => clearTimeout(timer);
  }, []);
  async function update(id, status) {
    const reason = status === "REJECTED" ? window.prompt("Please enter a rejection reason:", "Please upload a clearer copy of this document.") : undefined;
    if (status === "REJECTED" && !reason?.trim()) return;
    const response = await fetch(`/api/admin/documents/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status, reason }) });
    const data = await response.json();
    if (!response.ok) return setError(data.error);
    load();
  }
  if (error) return <p className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>;
  if (!documents) return <p className="text-sm text-slate-500">Loading documents...</p>;

  const filteredDocs = documents.filter((doc) => {
    if (filterStatus === "ALL") return true;
    return doc.verificationStatus === filterStatus;
  });

  return (
    <div>
      <h2 className="mb-2 font-display text-3xl text-gray-950">User Documents</h2>
      <p className="mb-6 text-sm text-slate-500">Review pending, verified and rejected documents uploaded by users.</p>

      {/* Tabs */}
      <div className="mb-6 flex gap-2">
        {["ALL", "PENDING", "VERIFIED", "REJECTED"].map((st) => (
          <button
            key={st}
            onClick={() => setFilterStatus(st)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              filterStatus === st
                ? "bg-[#c41920] text-white shadow-sm"
                : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            {st} ({documents.filter((d) => (st === "ALL" ? true : d.verificationStatus === st)).length})
          </button>
        ))}
      </div>

      <section className="overflow-x-auto rounded-2xl border border-gray-100 bg-white">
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
            {filteredDocs.map((document) => (
              <tr key={document.id} className="border-t border-slate-100">
                <td className="p-4">
                  <strong>{document.user.name}</strong>
                  <br />
                  <span className="text-xs text-slate-500">{document.user.email} · {document.user.phone}</span>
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
                    <a href={document.cloudinaryUrl} target="_blank" rel="noreferrer" className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold">View</a>
                    <button onClick={() => update(document.id, "VERIFIED")} className="rounded-lg bg-green-700 px-3 py-2 text-xs font-semibold text-white">Verify</button>
                    <button onClick={() => update(document.id, "REJECTED")} className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white">Reject</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!filteredDocs.length && <p className="p-10 text-center text-sm text-slate-500">No documents found matching this filter.</p>}
      </section>
    </div>
  );
}
