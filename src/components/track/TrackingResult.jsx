import { lazy, Suspense } from "react";
import { Link, ClientOnly } from "@tanstack/react-router";
import { ArrowRight, MapPin } from "lucide-react";
import { StatusBadge } from "@/components/track/StatusBadge";
import { ProgressRail } from "@/components/track/ProgressRail";
import { TrackingTimeline } from "@/components/track/TrackingTimeline";
import { formatDate, formatDateTime, formatNumber } from "@/lib/format";
import { useI18n } from "@/lib/i18n";

const ShipmentMap = lazy(() => import("@/components/track/ShipmentMap"));

export function TrackingResult({ shipment, events }) {
  const { t, lang } = useI18n();

  const facts = [
    { label: t("track.trackingNumber"), value: shipment.tracking_number, mono: true },
    { label: t("track.lastLocation"), value: shipment.last_location || "—" },
    { label: t("track.lastUpdate"), value: formatDateTime(shipment.last_update_at, lang) },
    {
      label: shipment.status === "delivered" ? t("track.deliveredOn") : t("track.eta"),
      value:
        shipment.status === "delivered"
          ? formatDateTime(shipment.delivered_at, lang)
          : formatDate(shipment.estimated_delivery, lang),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="border border-border bg-white">
        <div className="flex flex-col gap-4 border-b border-border p-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {t("track.trackingNumber")}
            </p>
            <p className="mt-1 font-mono text-xl font-bold tracking-wide text-brand-navy" dir="ltr">
              {shipment.tracking_number}
            </p>
            {shipment.is_demo ? (
              <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-brand-orange">{t("track.demoNote")}</p>
            ) : null}
          </div>
          <StatusBadge status={shipment.status} className="self-start" />
        </div>

        <div className="grid gap-6 p-6 sm:grid-cols-2">
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {t("track.origin")}
            </p>
            <p className="mt-1.5 text-[15px] font-semibold text-brand-navy">
              {[shipment.origin_city, shipment.origin_country].filter(Boolean).join(", ") || "—"}
            </p>
          </div>
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {t("track.destination")}
            </p>
            <p className="mt-1.5 text-[15px] font-semibold text-brand-navy">
              {[shipment.destination_city, shipment.destination_country].filter(Boolean).join(", ") || "—"}
            </p>
          </div>
        </div>

        <div className="px-6 pb-6">
          <ProgressRail status={shipment.status} />
        </div>

        <dl className="grid grid-cols-2 gap-px border-t border-border bg-border sm:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label} className="bg-white p-4">
              <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{fact.label}</dt>
              <dd
                className={`mt-1.5 text-[12.5px] font-semibold text-brand-navy ${fact.mono ? "font-mono" : ""}`}
                dir={fact.mono ? "ltr" : undefined}
              >
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="grid grid-cols-2 gap-6 border-t border-border px-6 py-4 text-[12px] sm:grid-cols-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{t("track.weight")}</p>
            <p className="mt-1 font-semibold text-brand-navy">
              {shipment.weight_kg ? `${formatNumber(shipment.weight_kg, lang)} kg` : "—"}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{t("track.pieces")}</p>
            <p className="mt-1 font-semibold text-brand-navy">{formatNumber(shipment.package_count, lang)}</p>
          </div>
          <div className="col-span-2">
            <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{t("track.contents")}</p>
            <p className="mt-1 truncate font-semibold text-brand-navy">{shipment.contents || "—"}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="border border-border bg-white p-6 lg:col-span-7">
          <h3 className="text-[13px] font-bold uppercase tracking-[0.14em] text-brand-navy">{t("track.history")}</h3>
          <div className="mt-6">
            <TrackingTimeline events={events} />
          </div>
          <p className="mt-6 border-t border-border pt-4 text-[11px] leading-relaxed text-muted-foreground">
            {t("track.manualNote")}
          </p>
        </div>

        <div className="lg:col-span-5">
          <div className="h-[320px] overflow-hidden border border-border bg-brand-navy/5 lg:h-[420px]">
            <ClientOnly fallback={<div className="h-full w-full bg-brand-navy/5" />}>
              <Suspense fallback={<div className="h-full w-full bg-brand-navy/5" />}>
                <ShipmentMap events={events} />
              </Suspense>
            </ClientOnly>
          </div>
          <div className="mt-4 border border-border bg-white p-5">
            <h3 className="flex items-center gap-2 text-[13px] font-bold text-brand-navy">
              <MapPin className="h-4 w-4 text-brand-orange" />
              {t("track.helpTitle")}
            </h3>
            <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">{t("track.helpText")}</p>
            <Link
              to="/contact"
              className="mt-4 inline-flex items-center gap-2 text-[12px] font-semibold text-brand-orange hover:text-brand-orange2"
            >
              {t("track.helpCta")}
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}