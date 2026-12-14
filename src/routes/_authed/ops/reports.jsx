import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { PageHeader, Panel, StatCard } from "@/components/ops/PageHeader";
import { opsReports } from "@/lib/ops-fns";
import { serviceTypes } from "@/lib/content";
import { statusLabel } from "@/lib/statuses";
import { formatMonth } from "@/lib/format";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authed/ops/reports")({
  head: () => ({ meta: [{ title: "Reports — Nilebridge Operations" }] }),
  component: ReportsPage,
});

function BarList({ rows, labelFor }) {
  const max = Math.max(1, ...rows.map((row) => row.count));
  return (
    <ul className="space-y-3 p-4">
      {rows.length === 0 ? <li className="text-[12px] text-muted-foreground">—</li> : null}
      {rows.map((row) => (
        <li key={row.key}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="truncate text-[11.5px] text-brand-navy">{labelFor(row.key)}</span>
            <span className="shrink-0 font-mono text-[11px] text-muted-foreground">{row.count}</span>
          </div>
          <div className="mt-1 h-1.5 w-full bg-secondary">
            <div className="h-full bg-brand-orange" style={{ width: `${Math.round((row.count / max) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function ReportsPage() {
  const { t, tr, lang } = useI18n();
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    opsReports()
      .then(setData)
      .catch(() => setFailed(true));
  }, []);

  if (failed) return <p className="border border-red-200 bg-red-50 p-6 text-sm text-red-700">{t("dash.common.error")}</p>;
  if (!data) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-brand-orange" />
        {t("dash.common.loading")}
      </div>
    );
  }

  const rate = data.total ? Math.round((data.delivered / data.total) * 100) : 0;

  return (
    <div className="space-y-5">
      <PageHeader title={t("dash.reports.title")} intro={t("dash.reports.intro")} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label={t("dash.reports.total")} value={data.total} />
        <StatCard label={t("dash.reports.delivered")} value={data.delivered} tone="success" />
        <StatCard label={t("dash.reports.rate")} value={`${rate}%`} tone="accent" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title={t("dash.reports.byStatus")}>
          <BarList rows={data.byStatus} labelFor={(key) => statusLabel(key, lang)} />
        </Panel>
        <Panel title={t("dash.reports.byService")}>
          <BarList
            rows={data.byService}
            labelFor={(key) => {
              const service = serviceTypes.find((item) => item.value === key);
              return service ? tr(service) : key;
            }}
          />
        </Panel>
        <Panel title={t("dash.reports.byDestination")}>
          <BarList rows={data.byDestination} labelFor={(key) => key} />
        </Panel>
        <Panel title={t("dash.reports.monthly")}>
          <BarList rows={data.monthly} labelFor={(key) => formatMonth(key, lang)} />
        </Panel>
      </div>
    </div>
  );
}