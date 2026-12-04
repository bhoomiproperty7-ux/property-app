import { redirect } from "next/navigation";
import { headers } from "next/headers";
import AdminSidebar from "@/components/AdminSidebar";
import { AdminProvider } from "@/components/AdminContext";
import { requireAdmin } from "@/lib/serverAuth";

export default async function AdminLayout({ children }) {
  // proxy.js identifies the public admin-login route before this protected
  // layout executes. Every other /admin route requires the admin-only cookie.
  if ((await headers()).get("x-yourdreamland-admin-login") === "1") return children;
  const auth = await requireAdmin();
  if (!auth.user) redirect("/admin/login");
  const isSuperAdmin = auth.user.role === "SUPER_ADMIN";
  const initialAdmin = {
    id: auth.user.id,
    name: auth.user.name,
    email: auth.user.email,
    role: auth.user.role,
    adminArea: auth.user.adminArea || null,
  };

  return (
    <AdminProvider initialAdmin={initialAdmin}>
      <div className="min-h-screen bg-[#faf7f7] lg:pl-64">
        <AdminSidebar userRole={auth.user.role} />
        <header className="border-b border-[#fecdd3] bg-white px-6 py-5 lg:px-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#c41920]">
              {isSuperAdmin ? "Yourdreamland Super Admin workspace" : "Yourdreamland Admin workspace"}
            </p>
            <h1 className="mt-1 font-display text-2xl text-[#180e0f]">
              {isSuperAdmin ? "Super Admin Control Centre" : "Admin Control Centre"}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide shadow-sm ${
                isSuperAdmin
                  ? "bg-[#c41920] text-white"
                  : "bg-slate-100 text-slate-700 border border-slate-200"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isSuperAdmin ? "bg-white animate-pulse" : "bg-emerald-500"
                }`}
              />
              {isSuperAdmin ? "SUPER ADMIN" : "ADMIN"}
            </span>
            <span className="text-xs font-semibold text-gray-500 hidden sm:inline">
              {auth.user.name || auth.user.email}
            </span>
          </div>
        </header>
        <main className="px-5 py-8 lg:px-10">{children}</main>
      </div>
    </AdminProvider>
  );
}
