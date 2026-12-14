import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Search } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function TrackingForm({ tone = "light", className, autoFocus = false, defaultValue = "" }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [value, setValue] = useState(defaultValue);

  const submit = (event) => {
    event.preventDefault();
    const number = value.trim().toUpperCase().replace(/\s+/g, "");
    if (!number) return;
    navigate({ to: "/track", search: { number } });
  };

  const onDark = tone === "dark";

  return (
    <form onSubmit={submit} className={cn("w-full", className)} role="search">
      <div
        className={cn(
          "flex flex-col gap-2 border p-1.5 sm:flex-row sm:items-center",
          onDark ? "border-white/15 bg-white/5 backdrop-blur" : "border-border bg-white shadow-sm",
        )}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2 px-3">
          <Search className={cn("h-4 w-4 shrink-0", onDark ? "text-brand-cream/50" : "text-muted-foreground")} />
          <input
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder={t("hero.trackPlaceholder")}
            aria-label={t("hero.trackPlaceholder")}
            autoFocus={autoFocus}
            className={cn(
              "h-11 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground",
              onDark ? "text-brand-cream placeholder:text-brand-cream/45" : "text-brand-navy",
            )}
          />
        </div>
        <button
          type="submit"
          className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 bg-brand-orange px-5 text-[13px] font-semibold text-white transition-colors hover:bg-brand-orange2"
        >
          {t("hero.trackCta")}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
        </button>
      </div>
    </form>
  );
}