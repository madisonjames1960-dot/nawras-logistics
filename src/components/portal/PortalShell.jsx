import { Outlet, Link } from "@tanstack/react-router";
import { LogOut, Package } from "lucide-react";
import { Brand } from "@/components/Brand";
import { LanguageToggle } from "@/components/site/LanguageToggle";
import { useAuth } from "@/lib/AuthContext";
import { useI18n } from "@/lib/i18n";

export function PortalShell() {
  const { t } = useI18n();
  const { user, logout } = useAuth();

  const isStaff = user?.role === "admin" || ["operations", "driver"].includes(user?.staff_role);

  const nav = [
    { to: "/portal", label: t("dash.nav.overview") },
    { to: "/portal/addresses", label: t("dash.nav.addresses") },
    { to: "/portal/profile", label: t("dash.nav.profile") },
    { to: "/portal/support", label: t("dash.nav.support") },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-brand-cream/95 backdrop-blur">
        <div className="shell flex h-[68px] items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Brand />
            <span className="hidden h-6 w-px bg-border sm:block" />
            <p className="hidden text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground sm:block">
              {t("dash.nav.portal")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            {isStaff ? (
              <Link
                to="/ops"
                className="hidden items-center gap-1.5 border border-border px-3 py-2 text-[11.5px] font-semibold text-brand-navy transition-colors hover:border-brand-navy sm:inline-flex"
              >
                <Package className="h-3.5 w-3.5 text-brand-orange" />
                {t("dash.nav.overview")}
              </Link>
            ) : null}
            <button
              type="button"
              onClick={() => logout()}
              className="inline-flex items-center gap-1.5 px-2 py-2 text-[11.5px] font-semibold text-muted-foreground transition-colors hover:text-brand-navy"
            >
              <LogOut className="h-3.5 w-3.5 rtl:-scale-x-100" />
              <span className="hidden sm:inline">{t("dash.common.signOut")}</span>
            </button>
          </div>
        </div>
        <div className="shell">
          <nav className="-mb-px flex gap-6 overflow-x-auto no-scrollbar" aria-label="Account">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/portal" }}
                className="whitespace-nowrap border-b-2 border-transparent py-3 text-[12.5px] font-semibold text-muted-foreground transition-colors hover:text-brand-navy"
                activeProps={{ className: "border-brand-orange text-brand-navy" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="shell py-8 lg:py-12">
        <Outlet />
      </main>
    </div>
  );
}