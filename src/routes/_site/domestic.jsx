import { lazy, Suspense } from "react";
import { createFileRoute, Link, ClientOnly } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { images, egyptCities, processSteps } from "@/lib/content";
import { useI18n } from "@/lib/i18n";

const EgyptMap = lazy(() => import("@/components/site/EgyptMap"));

export const Route = createFileRoute("/_site/domestic")({
  head: () => ({
    meta: [
      { title: "Domestic delivery across Egypt — Nilebridge Logistics" },
      { name: "description", content: "Door-to-door delivery across Egyptian governorates through our Cairo, Giza and Alexandria hubs." },
    ],
  }),
  component: DomesticPage,
});

function DomesticPage() {
  const { t, tr } = useI18n();

  return (
    <>
      <PageHero
        eyebrow={t("domesticPage.eyebrow")}
        title={t("domesticPage.title")}
        intro={t("domesticPage.intro")}
        image={images.vans}
      />

      <section className="bg-background py-14 lg:py-20">
        <div className="shell grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <div className="h-[380px] overflow-hidden border border-border bg-brand-navy/5 sm:h-[460px]">
              <ClientOnly fallback={<div className="h-full w-full bg-brand-navy/5" />}>
                <Suspense fallback={<div className="h-full w-full bg-brand-navy/5" />}>
                  <EgyptMap />
                </Suspense>
              </ClientOnly>
            </div>
            <p className="mt-3 text-[11px] uppercase tracking-[0.12em] text-muted-foreground">{t("domestic.note")}</p>
          </div>
          <div className="lg:col-span-5">
            <h2 className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              {t("domesticPage.coverageTitle")}
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[13px] text-brand-navy/80">
              {egyptCities.map((city) => (
                <li key={city.name.en} className="flex items-center gap-2">
                  <span className={`h-1.5 w-1.5 shrink-0 ${city.hub ? "bg-brand-orange" : "bg-brand-navy/30"}`} />
                  {tr(city.name)}
                  {city.hub ? <span className="text-[9.5px] uppercase tracking-[0.1em] text-brand-orange">hub</span> : null}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-brand-cream py-14 lg:py-20">
        <div className="shell">
          <h2 className="display text-3xl text-brand-navy sm:text-4xl">{t("domesticPage.howTitle")}</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {processSteps.slice(0, 6).map((step, index) => (
              <div key={step} className="border-t border-border pt-5">
                <span className="font-mono text-[11px] text-brand-orange">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="mt-2 text-[15px] font-bold text-brand-navy">{t(`process.${step}.title`)}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{t(`process.${step}.desc`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-background py-14 lg:py-20">
        <div className="shell flex flex-col items-start justify-between gap-6 border border-border bg-white p-8 sm:flex-row sm:items-center lg:p-10">
          <div>
            <h2 className="text-2xl font-bold text-brand-navy">{t("domesticPage.ctaTitle")}</h2>
            <p className="mt-2 text-[13.5px] text-muted-foreground">{t("domesticPage.ctaText")}</p>
          </div>
          <Link
            to="/contact"
            className="inline-flex shrink-0 items-center gap-2 bg-brand-orange px-6 py-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-brand-orange2"
          >
            {t("domesticPage.cta")}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      </section>
    </>
  );
}