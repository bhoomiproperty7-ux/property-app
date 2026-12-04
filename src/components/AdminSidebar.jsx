"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  BarChart3,
  Users,
  Building2,
  X,
  Menu,
  LogOut,
  FileBarChart,
  Settings,
  UserX,
  MessageSquare,
  Trash2,
  Sparkles,
  HardHat,
  Home,
} from "lucide-react";

const allLinks = [
  { href: "/admin/dashboard", label: "Dashboard", icon: BarChart3, superAdminOnly: false },
  { href: "/admin/users", label: "Users", icon: Users, superAdminOnly: false },
  { href: "/admin/properties", label: "Properties", icon: Building2, superAdminOnly: false },
  { href: "/admin/recommendations", label: "Recommendations", icon: Sparkles, superAdminOnly: true },
  { href: "/admin/bhk-lifestyle", label: "BHK Lifestyle", icon: Home, superAdminOnly: true },
  { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquare, superAdminOnly: true },
  { href: "/admin/builders", label: "Popular Builders", icon: HardHat, superAdminOnly: true },
  { href: "/admin/festival-offer", label: "Festival Offer", icon: Sparkles, superAdminOnly: true },
  { href: "/admin/recycle-bin", label: "Recycle Bin", icon: Trash2, superAdminOnly: true },
  { href: "/admin/inquiries", label: "Inquiries", icon: MessageSquare, superAdminOnly: false },
  { href: "/admin/reports", label: "Reports", icon: FileBarChart, superAdminOnly: false },
  { href: "/admin/settings", label: "Settings", icon: Settings, superAdminOnly: false },
];

export default function AdminSidebar({ userRole: initialRole }) {
  const [open, setOpen] = useState(false);
  const [counts, setCounts] = useState({});
  const [role, setRole] = useState(initialRole || null);
  const router = useRouter();
  const pathname = usePathname();

  // Fetch live counts and role with seen timestamps from localStorage
  const refreshCounts = useCallback(() => {
    const seenUsersAt = typeof window !== "undefined" ? localStorage.getItem("yourdreamland_admin_seen_users_at") : null;
    const seenInquiriesAt = typeof window !== "undefined" ? localStorage.getItem("yourdreamland_admin_seen_inquiries_at") : null;

    const params = new URLSearchParams();
    if (seenUsersAt) params.set("seenUsersAt", seenUsersAt);
    if (seenInquiriesAt) params.set("seenInquiriesAt", seenInquiriesAt);

    fetch(`/api/admin/dashboard?${params.toString()}`, { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.stats) {
          setCounts(data.stats);
        }
        if (data?.role) {
          setRole(data.role);
        }
      })
      .catch(() => { });
  }, []);

  // When admin navigates to /admin/users or /admin/inquiries, mark as seen
  useEffect(() => {
    if (!pathname) return undefined;

    const resetPatch = {};
    if (pathname.startsWith("/admin/users") && !pathname.startsWith("/admin/users/delete")) {
      localStorage.setItem("yourdreamland_admin_seen_users_at", new Date().toISOString());
      resetPatch.newUsers = 0;
    }

    if (pathname.startsWith("/admin/inquiries")) {
      localStorage.setItem("yourdreamland_admin_seen_inquiries_at", new Date().toISOString());
      resetPatch.newInquiries = 0;
    }

    if (Object.keys(resetPatch).length === 0) return undefined;
    const timer = setTimeout(() => {
      setCounts((prev) => ({ ...prev, ...resetPatch }));
    }, 0);
    return () => clearTimeout(timer);
  }, [pathname]);

  // Initial fetch and 15s auto-polling for real-time live notification updates
  useEffect(() => {
    refreshCounts();
    const interval = setInterval(refreshCounts, 15000);
    return () => clearInterval(interval);
  }, [refreshCounts]);

  async function logout() {
    await fetch("/api/admin/auth/logout", {
      method: "POST",
      credentials: "include",
    });

    router.replace("/admin/login");
    router.refresh();
  }

  const isSuperAdmin = role === "SUPER_ADMIN";

  // Filter links: Recycle Bin and Super Admin actions are only visible to Super Admin
  const filteredLinks = allLinks.filter((item) => {
    if (item.superAdminOnly) {
      return isSuperAdmin;
    }
    return true;
  });

  return (
    <>
      <button
        aria-label="Open admin menu"
        onClick={() => setOpen(true)}
        className="fixed left-4 top-24 z-40 rounded-lg bg-[#c41920] p-2 text-white shadow-lg shadow-[#c41920]/30 lg:hidden"
      >
        <Menu size={20} />
      </button>

      {open && (
        <button
          aria-label="Close admin menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-full w-64 flex-col border-r border-[#3d070b] bg-[#200406] p-5 text-white shadow-xl transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        <div className="mb-6 flex shrink-0 items-center justify-between border-b border-white/10 pb-5">
          <Link
            href="/"
            className="group flex items-center gap-3 transition hover:opacity-90"
            title="Go to Yourdreamland Homepage"
          >
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#e11d48] via-[#c41920] to-[#8e1016] text-white shadow-md shadow-[#c41920]/30 ring-1 ring-white/20">
              <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none">
                <path d="M5 14 L16 5 L27 14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M8 13.5 V25 H24 V13.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M13 25 V18 Q16 15 19 18 V25" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="16" cy="4.2" r="1.4" fill="#fde047" />
              </svg>
            </div>
            <div>
              <p className="text-base font-black tracking-wide text-white group-hover:text-[#fecdd3] transition-colors leading-none">
                YOUR<span className="text-[#c41920]">DREAMLAND</span>
              </p>
              <p className="mt-1 text-[8px] font-bold tracking-[.18em] text-[#fecdd3]">
                {isSuperAdmin ? "SUPER ADMIN PANEL" : "ADMIN PANEL"}
              </p>
            </div>
          </Link>

          <button
            aria-label="Close admin menu"
            onClick={() => setOpen(false)}
            className="text-white lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable nav menu */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto pr-1 [scrollbar-width:thin] [scrollbar-color:#c41920_transparent]">
          {filteredLinks.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            const count =
              item.label === "Users"
                ? counts.newUsers
                : item.label === "Properties"
                  ? counts.pendingListings
                  : item.label === "Recycle Bin"
                    ? counts.deletedUsers
                    : item.label === "Inquiries"
                      ? counts.newInquiries
                      : null;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive
                    ? "bg-[#c41920] text-white shadow-md"
                    : "text-[#fff1f2] hover:bg-[#c41920]/60 hover:text-white"
                  }`}
              >
                <Icon size={18} />
                <span className="flex-1">{item.label}</span>

                {count > 0 && (
                  <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-bold text-[#c41920] shadow-sm">
                    {count}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Fixed bottom footer logout button */}
        <div className="shrink-0 pt-4 border-t border-white/10 mt-3">
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-[#fecdd3] transition hover:bg-white/10 hover:text-white"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
