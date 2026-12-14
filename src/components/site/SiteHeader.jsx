import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowUpRight, Clock, Mail, MapPin, Menu, Package, Phone, X } from "lucide-react";
import { Brand } from "@/components/Brand";
import { LanguageToggle } from "@/components/site/LanguageToggle";
import { navItems } from "@/lib/content";
import { useI18n } from "@/lib/i18n";
import { useSiteSettings } from "@/lib/useSiteSettings";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const { t, tr } = useI18n();
  const settings = useSiteSettings();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const accountLabel = user ? t("common.dashboard") : t("common.login");
  const accountTo = user ? "/portal" : "/login";

  return (
    <header className="sticky top-0 z-40">
      <div className="hidden bg-brand-navy text-brand-cream/75 lg:block">
        <div className="shell flex h-9 items-center justify-between text-[11px]">
          <div className="flex items-center gap-6">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3 w-3 text-brand-orange" />
              {tr(settings.address)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-3 w-3 text-brand-orange" />
              {settings.support_email}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3 w-3 text-brand-orange" />
              {tr(settings.hours)}
            </span>
          </div>
          <LanguageToggle onDark />
        </div>
      </div>

      <div
        className={cn(
          "border-b bg-brand-cream/95 backdrop-blur transition-shadow",
          scrolled ? "border-border shadow-[0_1px_12px_rgba(10,31,51,0.06)]" : "border-transparent",
        )}
      >
        <div className="shell flex h-[72px] items-center justify-between gap-4">
          <Brand />

          <nav className="hidden items-center gap-6 xl:flex" aria-label="Main">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="relative py-2 text-[13px] font-medium text-brand-navy/75 transition-colors hover:text-brand-navy"
                activeProps={{ className: "text-brand-navy" }}
                activeOptions={{ exact: item.to === "/" }}
              >
                {t(item.key)}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/track"
              className="hidden items-center gap-2 border border-border px-3.5 py-2 text-[12px] font-semibold text-brand-navy transition-colors hover:border-brand-navy sm:inline-flex"
            >
              <Package className="h-3.5 w-3.5 text-brand-orange" />
              {t("common.track")}
            </Link>
            <Link
              to={accountTo}
              className="hidden items-center gap-2 bg-brand-navy px-4 py-2.5 text-[12px] font-semibold text-brand-cream transition-colors hover:bg-brand-navy2 sm:inline-flex"
            >
              {accountLabel}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <div className="lg:hidden">
              <LanguageToggle />
            </div>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center border border-border text-brand-navy xl:hidden"
              aria-label={t("common.menu")}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-brand-cream xl:hidden">
          <div className="shell flex h-[72px] shrink-0 items-center justify-between border-b border-border">
            <Brand />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-10 w-10 items-center justify-center border border-border text-brand-navy"
              aria-label={t("common.close")}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="shell flex-1 overflow-y-auto py-6" aria-label="Mobile">
            <ul className="divide-y divide-border border-t border-border">
              {navItems.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between py-4 text-lg font-semibold text-brand-navy"
                  >
                    {t(item.key)}
                    <ArrowUpRight className="h-4 w-4 text-brand-orange" />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate({ to: "/track" });
                }}
                className="inline-flex items-center justify-center gap-2 bg-brand-orange px-4 py-3 text-sm font-semibold text-white"
              >
                <Package className="h-4 w-4" />
                {t("common.track")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate({ to: accountTo });
                }}
                className="inline-flex items-center justify-center gap-2 border border-border px-4 py-3 text-sm font-semibold text-brand-navy"
              >
                {accountLabel}
              </button>
            </div>
            <div className="mt-8 space-y-2 text-[12px] text-muted-foreground">
              <p className="inline-flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-brand-orange" />
                {settings.support_phone}
              </p>
              <p className="inline-flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-brand-orange" />
                {settings.support_email}
              </p>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}