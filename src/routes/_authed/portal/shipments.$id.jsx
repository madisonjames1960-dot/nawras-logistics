import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Loader2 } from "lucide-react";
import { TrackingResult } from "@/components/track/TrackingResult";
import { customerShipment } from "@/lib/server-fns";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authed/portal/shipments/$id")({
  head: () => ({ meta: [{ title: "Shipment — Nilebridge" }] }),
  component: PortalShipment,
});

function PortalShipment() {
  const { t } = useI18n();
  const { id } = Route.useParams();
  const [state, setState] = useState({ loading: true, data: null, error: false });

  useEffect(() => {
    let active = true;
    customerShipment({ data: { id } })
      .then((result) => {
        if (active) setState({ loading: false, data: result, error: false });
      })
      .catch(() => {
        if (active) setState({ loading: false, data: null, error: true });
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (state.loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-brand-orange" />
        {t("dash.common.loading")}
      </div>
    );
  }

  if (state.error || !state.data?.found) {
    return (
      <div className="border border-border bg-white p-8">
        <p className="font-semibold text-brand-navy">{t("dash.shipments.notFound")}</p>
        <Link to="/portal" className="mt-4 inline-flex items-center gap-2 text-[12.5px] font-semibold text-brand-orange">
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          {t("dash.common.back")}
        </Link>
      </div>
    );
  }

  const { shipment, events } = state.data;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link to="/portal" className="inline-flex items-center gap-2 text-[12px] font-semibold text-muted-foreground hover:text-brand-navy">
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          {t("dash.portal.title")}
        </Link>
        <Link to="/portal/support" className="text-[12px] font-semibold text-brand-orange hover:text-brand-orange2">
          {t("dash.portal.supportTitle")}
        </Link>
      </div>

      <TrackingResult shipment={shipment} events={events} />

      <div className="grid gap-px border border-border bg-border sm:grid-cols-3">
        <div className="bg-white p-5">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {t("dash.portal.recipient")}
          </p>
          <p className="mt-1.5 text-[13px] font-semibold text-brand-navy">{shipment.recipient_name || "—"}</p>
          <p className="mt-1 text-[12px] text-muted-foreground">{shipment.recipient_phone || "—"}</p>
          <p className="mt-1 text-[12px] text-muted-foreground">{shipment.recipient_address || "—"}</p>
        </div>
        <div className="bg-white p-5">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {t("dash.portal.sender")}
          </p>
          <p className="mt-1.5 text-[13px] font-semibold text-brand-navy">{shipment.sender_name || "—"}</p>
          <p className="mt-1 text-[12px] text-muted-foreground">{shipment.sender_city || "—"}</p>
        </div>
        <div className="bg-white p-5">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {t("dash.portal.driver")}
          </p>
          <p className="mt-1.5 text-[13px] font-semibold text-brand-navy">{shipment.assigned_driver_name || "—"}</p>
          <p className="mt-1 text-[12px] text-muted-foreground">{shipment.destination_facility_name || "—"}</p>
        </div>
      </div>
    </div>
  );
}