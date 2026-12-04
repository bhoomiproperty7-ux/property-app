"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Users,
  UserCheck,
  Building2,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
  FileClock,
  FileCheck2,
  FileX2,
  ArrowUpRight,
} from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import { useAdmin } from "@/components/AdminContext";

const cards = [
  { key: "totalUsers", label: "Total Users", href: "/admin/users", icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
  { key: "activeUsers", label: "Active Users", href: "/admin/users/active", icon: UserCheck, color: "text-emerald-600", bg: "bg-emerald-50" },
  { key: "totalListings", label: "Total Properties", href: "/admin/properties", icon: Building2, color: "text-indigo-600", bg: "bg-indigo-50" },
  { key: "pendingListings", label: "Pending Properties", href: "/admin/properties?status=PENDING", icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
  { key: "approvedListings", label: "Approved Properties", href: "/admin/properties?status=APPROVED", icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50" },
  { key: "rejectedListings", label: "Rejected Properties", href: "/admin/properties?status=REJECTED", icon: XCircle, color: "text-red-600", bg: "bg-red-50" },
  { key: "totalDocuments", label: "Total Documents", href: "/admin/documents?status=ALL", icon: FileText, color: "text-purple-600", bg: "bg-purple-50" },
  { key: "pendingDocuments", label: "Pending Documents", href: "/admin/documents?status=PENDING", icon: FileClock, color: "text-orange-600", bg: "bg-orange-50" },
  { key: "verifiedDocuments", label: "Verified Documents", href: "/admin/documents?status=VERIFIED", icon: FileCheck2, color: "text-teal-600", bg: "bg-teal-50" },
  { key: "rejectedDocuments", label: "Rejected Documents", href: "/admin/documents?status=REJECTED", icon: FileX2, color: "text-rose-600", bg: "bg-rose-50" },
];

export default function AdminDashboard() {
  const { dashboardCache, setDashboardCache, isDashboardFresh } = useAdmin();
  const [data, setData] = useState(dashboardCache);
  const [error, setError] = useState("");
  const fetchingRef = useRef(false);

  useEffect(() => {
    if (isDashboardFresh()) return undefined;
    if (fetchingRef.current) return undefined;

    let active = true;
    fetchingRef.current = true;

    const seenUsersAt =
      typeof window !== "undefined" ? localStorage.getItem("yourdreamland_admin_seen_users_at") : null;
    const seenInquiriesAt =
      typeof window !== "undefined" ? localStorage.getItem("yourdreamland_admin_seen_inquiries_at") : null;

    const params = new URLSearchParams();
    if (seenUsersAt) params.set("seenUsersAt", seenUsersAt);
    if (seenInquiriesAt) params.set("seenInquiriesAt", seenInquiriesAt);

    const qs = params.toString();
    fetch(`/api/admin/dashboard${qs ? `?${qs}` : ""}`, { credentials: "include" })
      .then(async (response) => {
        const text = await response.text();
        let result = {};
        try {
          result = text ? JSON.parse(text) : {};
        } catch {
          throw new Error("Invalid response received from server. Please refresh.");
        }
        if (!response.ok) throw new Error(result.error || `Server returned error (${response.status})`);
        if (active) {
          setData(result);
          setDashboardCache(result);
        }
      })
      .catch((reason) => {
        if (active && !data) setError(reason.message);
      })
      .finally(() => {
        fetchingRef.current = false;
      });

    return () => {
      active = false;
    };
  }, [isDashboardFresh, setDashboardCache, data]);

  if (error) return <p className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>;
  if (!data) {
    return (
      <div className="space-y-8">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
            <div key={idx} className="h-28 animate-pulse rounded-2xl border border-gray-100 bg-white p-5 shadow-sm" />
          ))}
        </div>
        <div className="grid gap-8 xl:grid-cols-2">
          <div className="h-56 animate-pulse rounded-2xl border border-gray-100 bg-white p-5 shadow-sm" />
          <div className="h-56 animate-pulse rounded-2xl border border-gray-100 bg-white p-5 shadow-sm" />
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* STATS CARDS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          const count = data.stats[card.key] ?? 0;
          return (
            <Link
              key={card.key}
              href={card.href}
              className="group relative rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#c41920]/30 hover:shadow-md cursor-pointer block"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{card.label}</span>
                <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.bg} ${card.color} transition-transform group-hover:scale-110`}>
                  <Icon size={16} />
                </span>
              </div>

              <div className="mt-3 flex items-baseline justify-between">
                <p className="font-display text-3xl font-extrabold text-gray-950">
                  {Number(count).toLocaleString("en-IN")}
                </p>
                <span className="flex items-center text-xs font-bold text-gray-400 group-hover:text-[#c41920] transition-colors">
                  View <ArrowUpRight size={14} className="ml-0.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* QUICK ACTIONS & RECENT ACTIVITY */}
      <div className="mt-8 grid gap-8 xl:grid-cols-2">
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="font-display text-2xl text-gray-950 font-bold">Quick actions</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              ["/admin/users/pending", "Review Pending Users"],
              ["/admin/documents", "Verify Documents"],
              ["/admin/properties?status=PENDING", "Review Pending Properties"],
              ["/admin/properties?status=ACTIVE", "View Active Properties"],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className="rounded-xl bg-gray-50 px-4 py-3 text-sm font-semibold text-gray-900 transition hover:bg-[#c41920] hover:text-white"
              >
                {label}
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="font-display text-2xl text-gray-950 font-bold">Recent activity</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {data.audits.map((audit) => (
              <p key={audit.id} className="py-3 text-sm">
                <strong>{audit.admin.name}</strong> {audit.action.replaceAll("_", " ")}
                <span className="ml-2 text-xs text-slate-500">
                  {new Date(audit.createdAt).toLocaleString("en-IN")}
                </span>
              </p>
            ))}
            {!data.audits.length && <p className="py-3 text-sm text-slate-500">No admin activity yet.</p>}
          </div>
        </section>
      </div>

      {/* RECENT USERS */}
      <section className="mt-8 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-2xl text-gray-950 font-bold">Recent users</h2>
          <Link href="/admin/users" className="text-xs font-bold text-[#c41920] hover:underline">
            View all users →
          </Link>
        </div>
        <div className="divide-y divide-slate-100">
          {data.recentUsers.map((user) => (
            <div key={user.id} className="flex items-center justify-between gap-4 py-3">
              <span>
                <strong className="text-gray-900">{user.name}</strong>
                <span className="ml-2 text-sm text-slate-500">
                  {user.email} · {new Date(user.createdAt).toLocaleDateString("en-IN")}
                </span>
              </span>
              <span className="rounded-full bg-gray-50 px-3 py-1 text-xs font-bold text-gray-700">
                {user.verificationStatus}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* RECENT PROPERTIES */}
      <section className="mt-8 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-2xl text-gray-950 font-bold">Recent properties</h2>
          <Link href="/admin/properties" className="text-xs font-bold text-[#c41920] hover:underline">
            View all properties →
          </Link>
        </div>
        <div className="divide-y divide-slate-100">
          {data.recentListings.map((listing) => (
            <Link
              href={`/admin/properties/${listing.id}`}
              key={listing.id}
              className="flex items-center justify-between gap-4 py-3 transition hover:bg-slate-50/60 px-2 rounded-xl"
            >
              <span>
                <strong className="text-gray-900">{listing.title}</strong>
                <span className="ml-2 text-sm text-slate-500">
                  {listing.city} · {listing.owner.name}
                </span>
              </span>
              <StatusBadge status={listing.status} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
