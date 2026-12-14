import { useState } from "react";
import { Outlet, Link, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  Building2,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShieldCheck,
  Truck,
  Users,
  X,
} from "lucide-react";
import { Brand } from "@/components/Brand";
import { LanguageToggle } from "@/components/site/LanguageToggle";
import { useAuth } from "@/lib/AuthContext";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/ops", key: "overview", icon: LayoutDashboard, access: "all" },
  { to: "/ops/shipments", key: "shipments", icon: Package, access: "all" },
  { to: "/ops/facilities", key: "facilities", icon: Building2, access: "admin" },
  { to: "/ops/drivers", key: "drivers", icon: Truck, access: "staff" },
  { to: "/ops/customers", key: "customers", icon: Users, access: "staff" },
  { to: "/ops/reports", key: "reports", icon: BarChart3, access: "staff" },
  { to: "/ops/team", key: "team", icon: ShieldCheck, access: "admin" },
  { to: "/ops/settings", key: "settings", icon: Settings, access: "admin" },
];

export function OpsShell() {
  const { t } = useI18n();
  const { user, logout, isLoadingAuth } = useAuth();
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  if (isLoadingAuth) {
    return <div className="min-h-screen bg-brand-navy" />;
  }

  const isAdmin = user?.role === "admin";
  const isDriver = user?.staff_role === "driver" && !isAdmin;
  const isStaff = isAdmin || ["operations", "driver"].includes(user?.staff_role);

  if (!isStaff) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6">
        <div className="max-w-md border border-border bg-white p-8 text-center">
          <ShieldCheck className="mx-auto h-8 w-8 text-brand-orange" />
          <h1 className="mt-4 text-lg font-bold text-brand-navy">{t("dash.common.forbidden")}</h1>
          <Link to="/portal" className="mt-5 inline-block bg-brand-navy px-5 py-2.5 text-[12.5px] font-semibold text-brand-cream">
            {t("dash.nav.portal")}
          </Link>
        </div>
      </div>
    );
  }

  const items = NAV.filter((item) => {
    if (item.access === "all") return true;
    if (isDriver) return false;
    if (item.access === "admin") return isAdmin;
    return true;
  });

  const isActive = (to) => (to === "/ops" ? pathname === "/ops" : pathname.startsWith(to));

  const navList = (
    <nav className="flex-1 space-y-0.5 px-3 py-4" aria-label="Operations">
      {items.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.to);
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 border-s-2 px-3 py-2.5 text-[12.5px] font-medium transition-colors",
              active
                ? "border-brand-orange bg-white/10 text-brand-cream"
                : "border-transparent text-brand-cream/55 hover:bg-white/5 hover:text-brand-cream",
            )}
          >
            <Icon className={cn("h-4 w-4", active ? "text-brand-orange" : "text-brand-cream/40")} />
            {t(`dash.nav.${item.key}`)}
          </Link>
        );
      })}
    </nav>
  );

  const footer = (
    <div className="border-t border-white/10 px-4 py-4">
      <p className="truncate text-[12px] font-semibold text-brand-cream/90">{user?.full_name || user?.email}</p>
      <p className="mt-0.5 text-[10px] uppercase tracking-[0.12em] text-brand-cream/40">
        {isAdmin ? t("dash.team.roles.admin") : t(`dash.team.roles.${user?.staff_role || "none"}`)}
      </p>
      <div className="mt-3 flex items-center justify-between gap-2">
        <LanguageToggle onDark />
        <button
          type="button"
          onClick={() => logout()}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand-cream/50 hover:text-brand-cream"
        >
          <LogOut className="h-3.5 w-3.5 rtl:-scale-x-100" />
          {t("dash.common.signOut")}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F3F1EC] lg:flex">
      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col bg-brand-navy lg:flex">
        <div className="border-b border-white/10 px-4 py-4">
          <Brand tone="cream" />
        </div>
        {navList}
        {footer}
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-[#F3F1EC]/95 px-4 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center border border-border bg-white text-brand-navy"
            aria-label={t("common.menu")}
          >
            <Menu className="h-4 w-4" />
          </button>
          <Brand />
          <Link to="/ops/shipments" className="text-[11px] font-semibold text-brand-orange">
            {t("dash.nav.shipments")}
          </Link>
        </header>

        {open ? (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="flex w-[280px] flex-col bg-brand-navy">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
                <Brand tone="cream" />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="text-brand-cream/60"
                  aria-label={t("common.close")}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {navList}
              {footer}
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex-1 bg-brand-navy/60"
              aria-label={t("common.close")}
            />
          </div>
        ) : null}

        <main className="px-4 py-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}