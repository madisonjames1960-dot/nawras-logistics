import { lazy, Suspense } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { egyptCities } from "@/lib/content";
import { useI18n } from "@/lib/i18n";

const EgyptMap = lazy(() => import("@/components/site/EgyptMap"));

export function DomesticSection() {
  const { t, tr } = useI18n();

  return (
    <section className="border-b border-border bg-brand-cream py-20 lg:py-28">
      <div className="shell">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="eyebrow">{t("domestic.eyebrow")}</p>
            <h2 className="display mt-6 text-4xl text-brand-navy sm:text-5xl">{t("domestic.title")}</h2>
            <p className="mt-6 text-[15px] leading-relaxed text-muted-foreground">{t("domestic.intro")}</p>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[12px] text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-brand-orange" />
                {t("domestic.hub")}
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-brand-orange/70" />
                {t("nav.domestic")}
              </span>
            </div>
            <p className="mt-6 text-[11px] uppercase tracking-[0.12em] text-muted-foreground/70">
              {t("domestic.note")}
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="h-[360px] w-full overflow-hidden border border-border bg-brand-navy/5 sm:h-[440px] lg:h-[500px]">
              <ClientOnly fallback={<div className="h-full w-full bg-brand-navy/5" />}>
                <Suspense fallback={<div className="h-full w-full bg-brand-navy/5" />}>
                  <EgyptMap />
                </Suspense>
              </ClientOnly>
            </div>
            <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-2 text-[12px] text-brand-navy/70 sm:grid-cols-3">
              {egyptCities.map((city) => (
                <li key={city.name.en} className="flex items-center gap-2">
                  <span className="h-1 w-1 bg-brand-orange" />
                  {tr(city.name)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}