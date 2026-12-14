import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2, Plus, Search } from "lucide-react";
import { PageHeader } from "@/components/ops/PageHeader";
import { ShipmentForm } from "@/components/ops/ShipmentForm";
import { StatusBadge } from "@/components/track/StatusBadge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { opsCreateShipment, opsListDrivers, opsListFacilities, opsListShipments } from "@/lib/ops-fns";
import { serviceTypes } from "@/lib/content";
import { ALL_STATUSES, statusLabel } from "@/lib/statuses";
import { formatDate } from "@/lib/format";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authed/ops/shipments")({
  head: () => ({ meta: [{ title: "Shipments — Nilebridge Operations" }] }),
  component: ShipmentsPage,
});

const filterClass =
  "h-9 border border-border bg-white px-2.5 text-[12px] text-brand-navy outline-none focus:border-brand-navy";

function ShipmentsPage() {
  const { t, tr, lang } = useI18n();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [filters, setFilters] = useState({ status: "", service_type: "", from: "", to: "" });
  const [items, setItems] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [facilities, setFacilities] = useState([]);
  const [drivers, setDrivers] = useState([]);

  useEffect(() => {
    opsListFacilities().then((res) => setFacilities(res.items)).catch(() => {});
    opsListDrivers().then((res) => setDrivers(res.items)).catch(() => {});
  }, []);

  const params = { q, status: filters.status, service_type: filters.service_type, from: filters.from, to: filters.to };

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      opsListShipments({ data: params })
        .then((res) => {
          if (!active) return;
          setItems(res.items);
          setCursor(res.next_cursor);
          setHasMore(res.has_more);
        })
        .catch(() => {})
        .finally(() => active && setLoading(false));
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, filters.status, filters.service_type, filters.from, filters.to]);

  const loadMore = async () => {
    if (!cursor) return;
    const res = await opsListShipments({ data: { ...params, cursor } });
    setItems((prev) => [...prev, ...res.items]);
    setCursor(res.next_cursor);
    setHasMore(res.has_more);
  };

  const create = async (values) => {
    setSaving(true);
    try {
      const result = await opsCreateShipment({ data: { data: values } });
      setOpen(false);
      navigate({ to: "/ops/shipments/$id", params: { id: result.id } });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title={t("dash.shipments.title")} intro={t("dash.shipments.intro")}>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <button
              type="button"
              className="inline-flex items-center gap-2 bg-brand-orange px-4 py-2.5 text-[12px] font-semibold text-white hover:bg-brand-orange2"
            >
              <Plus className="h-3.5 w-3.5" />
              {t("dash.shipments.newShipment")}
            </button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{t("dash.shipments.createTitle")}</DialogTitle>
            </DialogHeader>
            <p className="text-[11.5px] text-muted-foreground">{t("dash.shipments.trackingNote")}</p>
            <ShipmentForm
              onSubmit={create}
              saving={saving}
              facilities={facilities}
              drivers={drivers}
              submitLabel={t("dash.common.create")}
            />
          </DialogContent>
        </Dialog>
      </PageHeader>

      <div className="mb-4 flex flex-wrap items-center gap-2 border border-border bg-white p-3">
        <div className="flex h-9 min-w-[220px] flex-1 items-center gap-2 border border-border px-2.5">
          <Search className="h-3.5 w-3.5 text-muted-foreground" />
          <input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder={t("dash.shipments.searchPlaceholder")}
            className="h-full w-full bg-transparent text-[12px] outline-none"
          />
        </div>
        <select
          value={filters.status}
          onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value }))}
          className={filterClass}
          aria-label={t("dash.shipments.filterStatus")}
        >
          <option value="">{t("dash.shipments.filterStatus")}</option>
          {ALL_STATUSES.map((status) => (
            <option key={status.value} value={status.value}>
              {statusLabel(status.value, lang)}
            </option>
          ))}
        </select>
        <select
          value={filters.service_type}
          onChange={(event) => setFilters((prev) => ({ ...prev, service_type: event.target.value }))}
          className={filterClass}
          aria-label={t("dash.shipments.filterService")}
        >
          <option value="">{t("dash.shipments.filterService")}</option>
          {serviceTypes.map((option) => (
            <option key={option.value} value={option.value}>
              {tr(option)}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={filters.from}
          onChange={(event) => setFilters((prev) => ({ ...prev, from: event.target.value }))}
          className={filterClass}
          aria-label={t("dash.shipments.filterFrom")}
        />
        <input
          type="date"
          value={filters.to}
          onChange={(event) => setFilters((prev) => ({ ...prev, to: event.target.value }))}
          className={filterClass}
          aria-label={t("dash.shipments.filterTo")}
        />
        {q || filters.status || filters.service_type || filters.from || filters.to ? (
          <button
            type="button"
            onClick={() => {
              setQ("");
              setFilters({ status: "", service_type: "", from: "", to: "" });
            }}
            className="h-9 px-2 text-[11.5px] font-semibold text-brand-orange"
          >
            {t("dash.common.clear")}
          </button>
        ) : null}
      </div>

      <div className="overflow-x-auto border border-border bg-white">
        <table className="w-full min-w-[860px] text-start">
          <thead>
            <tr className="border-b border-border bg-brand-cream/50 text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.shipments.trackingNumber")}</th>
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.shipments.route")}</th>
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.shipments.recipient")}</th>
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.shipments.status")}</th>
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.shipments.eta")}</th>
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.shipments.created")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.map((shipment) => (
              <tr
                key={shipment.id}
                onClick={() => navigate({ to: "/ops/shipments/$id", params: { id: shipment.id } })}
                className="cursor-pointer text-[12.5px] hover:bg-brand-cream/50"
              >
                <td className="px-4 py-3 font-mono font-semibold text-brand-navy" dir="ltr">
                  {shipment.tracking_number}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {[shipment.origin_city, shipment.origin_country].filter(Boolean).join(", ")} →{" "}
                  {[shipment.destination_city, shipment.destination_country].filter(Boolean).join(", ")}
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-brand-navy">{shipment.recipient_name || "—"}</p>
                  <p className="text-[11px] text-muted-foreground" dir="ltr">
                    {shipment.recipient_phone || ""}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={shipment.status} />
                </td>
                <td className="px-4 py-3 text-muted-foreground">{formatDate(shipment.estimated_delivery, lang)}</td>
                <td className="px-4 py-3 text-muted-foreground">{formatDate(shipment.created_date, lang)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {loading ? (
          <div className="flex items-center gap-2 px-4 py-6 text-[12px] text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-orange" />
            {t("dash.common.loading")}
          </div>
        ) : items.length === 0 ? (
          <p className="px-4 py-8 text-[12.5px] text-muted-foreground">{t("dash.shipments.noResults")}</p>
        ) : null}
      </div>

      {hasMore ? (
        <button
          type="button"
          onClick={loadMore}
          className="mt-3 border border-border bg-white px-4 py-2 text-[11.5px] font-semibold text-brand-navy hover:border-brand-navy"
        >
          {t("dash.shipments.loadMore")}
        </button>
      ) : null}
    </div>
  );
}