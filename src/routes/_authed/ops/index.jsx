import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { AlertTriangle, Loader2, Package } from "lucide-react";
import { PageHeader, Panel, StatCard } from "@/components/ops/PageHeader";
import { StatusBadge } from "@/components/track/StatusBadge";
import { opsOverview } from "@/lib/ops-fns";
import { statusLabel } from "@/lib/statuses";
import { formatDate, formatDateTime } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/AuthContext";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed/ops/")({
  head: () => ({ meta: [{ title: "Operations overview — Nilebridge" }] }),
  component: OpsOverview,
});

function OpsOverview() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    opsOverview()
      .then((result) => active && setData(result))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  if (failed) {
    return <p className="border border-red-200 bg-red-50 p-6 text-sm text-red-700">{t("dash.common.error")}</p>;
  }

  if (!data) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-brand-orange" />
        {t("dash.common.loading")}
      </div>
    );
  }

  const { stats } = data;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${t("dash.nav.overview")}`}
        intro={user?.full_name ? `${user.full_name} · ${new Date().toLocaleDateString(lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB")}` : ""}
      >
        <Link
          to="/ops/shipments"
          className="inline-flex items-center gap-2 bg-brand-navy px-4 py-2.5 text-[12px] font-semibold text-brand-cream hover:bg-brand-navy2"
        >
          <Package className="h-3.5 w-3.5" />
          {t("dash.shipments.title")}
        </Link>
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        <StatCard label={t("dash.stats.total")} value={stats.total} />
        <StatCard label={t("dash.stats.inTransit")} value={stats.inTransit} tone="accent" />
        <StatCard label={t("dash.stats.awaiting")} value={stats.awaitingCollection} />
        <StatCard label={t("dash.stats.outForDelivery")} value={stats.outForDelivery} />
        <StatCard label={t("dash.stats.delivered")} value={stats.delivered} tone="success" />
        <StatCard label={t("dash.stats.delayed")} value={stats.delayed} tone="warning" />
      </div>

      {data.isDriverOnly && data.assigned ? (
        <Panel title={t("dash.stats.outForDelivery")}>
          {data.assigned.length === 0 ? (
            <p className="p-4 text-[12.5px] text-muted-foreground">{t("dash.shipments.noResults")}</p>
          ) : (
            <ul className="divide-y divide-border">
              {data.assigned.map((shipment) => (
                <li key={shipment.id}>
                  <Link
                    to="/ops/shipments/$id"
                    params={{ id: shipment.id }}
                    className="flex items-center justify-between gap-4 p-4 hover:bg-brand-cream/60"
                  >
                    <div>
                      <p className="font-mono text-[12.5px] font-semibold text-brand-navy" dir="ltr">
                        {shipment.tracking_number}
                      </p>
                      <p className="mt-0.5 text-[12px] text-muted-foreground">
                        {shipment.recipient_name} · {shipment.destination_city}
                      </p>
                    </div>
                    <StatusBadge status={shipment.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-12">
        <Panel title={t("dash.reports.byStatus")} className="lg:col-span-5">
          <ul className="divide-y divide-border">
            {data.byStatus
              .slice()
              .sort((a, b) => b.count - a.count)
              .map((row) => (
                <li key={row.status} className="flex items-center justify-between px-4 py-2.5">
                  <StatusBadge status={row.status} />
                  <span className="text-[13px] font-bold text-brand-navy">{row.count}</span>
                </li>
              ))}
          </ul>
        </Panel>

        <Panel title={t("dash.nav.shipments")} className="lg:col-span-7">
          {data.recentEvents.length === 0 ? (
            <p className="p-4 text-[12.5px] text-muted-foreground">{t("dash.common.none")}</p>
          ) : (
            <ul className="divide-y divide-border">
              {data.recentEvents.map((event) => (
                <li key={event.id} className="flex items-start justify-between gap-4 px-4 py-3">
                  <div className="min-w-0">
                    <p className="font-mono text-[11.5px] font-semibold text-brand-navy" dir="ltr">
                      {event.tracking_number}
                    </p>
                    <p className="mt-0.5 truncate text-[12px] text-muted-foreground">
                      {statusLabel(event.status, lang)}
                      {event.location_name ? ` · ${event.location_name}` : ""}
                    </p>
                  </div>
                  <div className="shrink-0 text-end">
                    <p className="text-[10.5px] text-muted-foreground">{formatDateTime(event.occurred_at, lang)}</p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground/70">{event.recorded_by_name}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      {data.newEnquiries ? (
        <div className="flex items-center gap-3 border border-amber-200 bg-amber-50 px-4 py-3 text-[12.5px] text-amber-900">
          <AlertTriangle className="h-4 w-4" />
          {t("dash.customers.enquiries")}: {data.newEnquiries}
          <Link to="/ops/customers" className="ms-auto font-semibold underline">
            {t("dash.common.view")}
          </Link>
        </div>
      ) : null}

      <p className="text-[11px] text-muted-foreground">{formatDate(new Date().toISOString(), lang)}</p>
    </div>
  );
}