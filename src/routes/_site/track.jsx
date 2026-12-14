import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Loader2, PackageSearch } from "lucide-react";
import { TrackingForm } from "@/components/TrackingForm";
import { TrackingResult } from "@/components/track/TrackingResult";
import { trackShipment } from "@/lib/server-fns";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_site/track")({
  validateSearch: (search) => ({
    number: typeof search.number === "string" ? search.number : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Track a shipment — Nilebridge Logistics" },
      { name: "description", content: "Track a Nilebridge shipment by tracking number and see every recorded movement." },
    ],
  }),
  component: TrackPage,
});

function TrackPage() {
  const { t } = useI18n();
  const { number } = Route.useSearch();
  const [state, setState] = useState({ loading: false, result: null, error: false });

  useEffect(() => {
    if (!number) {
      setState({ loading: false, result: null, error: false });
      return;
    }
    let active = true;
    setState({ loading: true, result: null, error: false });
    trackShipment({ data: { number } })
      .then((result) => {
        if (active) setState({ loading: false, result, error: false });
      })
      .catch(() => {
        if (active) setState({ loading: false, result: null, error: true });
      });
    return () => {
      active = false;
    };
  }, [number]);

  return (
    <>
      <section className="bg-brand-navy pb-16 pt-14 text-brand-cream lg:pb-20 lg:pt-20">
        <div className="shell">
          <p className="eyebrow">{t("track.eyebrow")}</p>
          <div className="mt-5 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h1 className="display text-4xl text-brand-cream sm:text-5xl">{t("track.title")}</h1>
              <p className="mt-5 max-w-xl text-[14.5px] leading-relaxed text-brand-cream/65">{t("track.intro")}</p>
            </div>
            <div className="lg:col-span-5">
              <TrackingForm tone="dark" defaultValue={number ?? ""} />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-background py-14 lg:py-16">
        <div className="shell">
          {state.loading ? (
            <div className="flex items-center gap-3 border border-border bg-white p-8 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-brand-orange" />
              {t("track.loading")}
            </div>
          ) : null}

          {!state.loading && state.result?.found ? (
            <TrackingResult shipment={state.result.shipment} events={state.result.events} />
          ) : null}

          {!state.loading && (state.error || (state.result && !state.result.found)) ? (
            <div className="flex flex-col items-start gap-3 border border-border bg-white p-8 sm:flex-row sm:items-center">
              <PackageSearch className="h-8 w-8 shrink-0 text-brand-orange" />
              <div>
                <h2 className="text-base font-bold text-brand-navy">{t("track.emptyTitle")}</h2>
                <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-muted-foreground">{t("track.empty")}</p>
              </div>
            </div>
          ) : null}

          {!number ? (
            <div className="grid gap-4 sm:grid-cols-3">
              {[t("hero.fact1"), t("hero.fact2"), t("hero.fact3")].map((fact) => (
                <div key={fact} className="border border-border bg-white p-6">
                  <span className="block h-1 w-8 bg-brand-orange" />
                  <p className="mt-4 text-[13px] font-semibold leading-snug text-brand-navy">{fact}</p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}