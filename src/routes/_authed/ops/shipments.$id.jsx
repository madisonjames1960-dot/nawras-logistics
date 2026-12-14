import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Copy, FileText, Link2, Loader2, Pencil, Printer, Trash2, Upload } from "lucide-react";
import { Panel } from "@/components/ops/PageHeader";
import { DetailRow } from "@/components/ops/FormBits";
import { ShipmentForm } from "@/components/ops/ShipmentForm";
import { MovementForm } from "@/components/ops/MovementForm";
import { TrackingTimeline } from "@/components/track/TrackingTimeline";
import { StatusBadge } from "@/components/track/StatusBadge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getSupabase } from "@/lib/supabaseClient";
import { opsAttachDocument, opsDocumentLink, opsDocumentUploadUrl } from "@/lib/document-fns";
import { printShipmentLabel, trackingUrl } from "@/lib/print-label";
import { useSiteSettings } from "@/lib/useSiteSettings";
import { opsDeleteShipment, opsGetShipment, opsUpdateShipment } from "@/lib/ops-fns";
import { formatDate, formatDateTime, formatNumber } from "@/lib/format";
import { serviceTypes, shippingMethods } from "@/lib/content";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authed/ops/shipments/$id")({
  head: () => ({ meta: [{ title: "Shipment — Nilebridge Operations" }] }),
  component: ShipmentDetail,
});

function ShipmentDetail() {
  const { t, tr, lang } = useI18n();
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");
  const [saveError, setSaveError] = useState("");
  const settings = useSiteSettings();

  const load = () =>
    opsGetShipment({ data: { id } })
      .then(setData)
      .catch(() => setFailed(true));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (failed) return <p className="border border-red-200 bg-red-50 p-6 text-sm text-red-700">{t("dash.common.error")}</p>;
  if (!data) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-brand-orange" />
        {t("dash.common.loading")}
      </div>
    );
  }
  if (!data.found) return <p className="border border-border bg-white p-6 text-sm">{t("dash.shipments.notFound")}</p>;

  const { shipment, events, facilities, drivers, permissions } = data;
  const service = serviceTypes.find((item) => item.value === shipment.service_type);
  const method = shippingMethods.find((item) => item.value === shipment.shipping_method);
  const documents = Array.isArray(shipment.documents) ? shipment.documents : [];

  const save = async (values) => {
    setSaving(true);
    setSaveError("");
    try {
      await opsUpdateShipment({ data: { id, patch: values } });
      setEditing(false);
      await load();
    } catch (caught) {
      setSaveError(caught?.message || t("dash.common.error"));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(t("dash.shipments.deleteConfirm"))) return;
    await opsDeleteShipment({ data: { id } });
    navigate({ to: "/ops/shipments" });
  };

  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      setNotice("");
      const { path, token } = await opsDocumentUploadUrl({ data: { id, filename: file.name } });
      const { error } = await getSupabase()
        .storage.from("shipment-documents")
        .uploadToSignedUrl(path, token, file, { contentType: file.type || undefined });
      if (error) throw error;
      await opsAttachDocument({ data: { id, path, name: file.name } });
      await load();
    } catch {
      setNotice(t("dash.shipments.uploadFailed"));
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const openDocument = async (document) => {
    if (!document.path) return;
    const tab = window.open("", "_blank");
    try {
      const { url } = await opsDocumentLink({ data: { id, path: document.path } });
      if (tab) tab.location.href = url;
      else window.location.href = url;
    } catch {
      tab?.close();
      setNotice(t("dash.common.error"));
    }
  };

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(t("dash.shipments.copied"));
      setTimeout(() => setNotice(""), 2000);
    } catch {
      window.prompt("", text);
    }
  };

  const printLabel = async () => {
    setNotice("");
    try {
      await printShipmentLabel({
        shipment,
        companyName: settings.company_name,
        supportPhone: settings.support_phone,
        labels: {
          scan: t("dash.shipments.labelScan"),
          to: t("dash.shipments.labelTo"),
          from: t("dash.shipments.labelFrom"),
          route: t("dash.shipments.labelRoute"),
          service: t("dash.shipments.labelService"),
          serviceValue: service ? tr(service) : "",
          pieces: t("dash.shipments.packageCount"),
          weight: t("dash.shipments.weight"),
          date: t("dash.shipments.labelDate"),
          print: t("dash.shipments.labelPrint"),
        },
      });
    } catch {
      setNotice(t("dash.shipments.popupBlocked"));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link to="/ops/shipments" className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-muted-foreground hover:text-brand-navy">
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
            {t("dash.shipments.title")}
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-2xl font-extrabold text-brand-navy" dir="ltr">
              {shipment.tracking_number}
            </h1>
            <StatusBadge status={shipment.status} />
            {shipment.is_demo ? (
              <span className="border border-border px-1.5 py-0.5 text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
                {t("dash.common.demo")}
              </span>
            ) : null}
          </div>
          <p className="mt-1.5 text-[11.5px] text-muted-foreground">
            {t("dash.shipments.created")}: {formatDateTime(shipment.created_date, lang)}
          </p>
          {notice ? <p className="mt-1.5 text-[11.5px] font-semibold text-brand-orange">{notice}</p> : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={printLabel}
            className="inline-flex items-center gap-1.5 bg-brand-navy px-3 py-2 text-[11.5px] font-semibold text-white hover:opacity-90"
          >
            <Printer className="h-3.5 w-3.5" />
            {t("dash.shipments.printLabel")}
          </button>
          <button
            type="button"
            onClick={() => copy(shipment.tracking_number)}
            className="inline-flex items-center gap-1.5 border border-border bg-white px-3 py-2 text-[11.5px] font-semibold text-brand-navy hover:border-brand-navy"
          >
            <Copy className="h-3.5 w-3.5" />
            {t("dash.shipments.copyCode")}
          </button>
          <button
            type="button"
            onClick={() => copy(trackingUrl(shipment.tracking_number))}
            className="inline-flex items-center gap-1.5 border border-border bg-white px-3 py-2 text-[11.5px] font-semibold text-brand-navy hover:border-brand-navy"
          >
            <Link2 className="h-3.5 w-3.5" />
            {t("dash.shipments.copyLink")}
          </button>
          <Link
            to="/track"
            search={{ number: shipment.tracking_number }}
            className="border border-border bg-white px-3 py-2 text-[11.5px] font-semibold text-brand-navy hover:border-brand-navy"
          >
            {t("common.track")}
          </Link>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-1.5 border border-border bg-white px-3 py-2 text-[11.5px] font-semibold text-brand-navy hover:border-brand-navy"
          >
            <Pencil className="h-3.5 w-3.5" />
            {t("dash.common.edit")}
          </button>
          {permissions.isAdmin ? (
            <button
              type="button"
              onClick={remove}
              className="inline-flex items-center gap-1.5 border border-border bg-white px-3 py-2 text-[11.5px] font-semibold text-red-600 hover:border-red-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t("dash.common.delete")}
            </button>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <Panel title={t("dash.shipments.route")}>
            <div className="p-4">
              <div className="mb-3 grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[9.5px] uppercase tracking-[0.1em] text-muted-foreground">{t("track.origin")}</p>
                  <p className="mt-1 text-[12.5px] font-semibold text-brand-navy">
                    {[shipment.origin_city, shipment.origin_country].filter(Boolean).join(", ") || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-[9.5px] uppercase tracking-[0.1em] text-muted-foreground">{t("track.destination")}</p>
                  <p className="mt-1 text-[12.5px] font-semibold text-brand-navy">
                    {[shipment.destination_city, shipment.destination_country].filter(Boolean).join(", ") || "—"}
                  </p>
                </div>
              </div>
              <DetailRow label={t("dash.shipments.serviceType")} value={service ? tr(service) : "—"} />
              <DetailRow label={t("dash.shipments.shippingMethod")} value={method ? tr(method) : "—"} />
              <DetailRow label={t("dash.shipments.estimatedDelivery")} value={formatDate(shipment.estimated_delivery, lang)} />
              <DetailRow label={t("dash.shipments.driver")} value={shipment.assigned_driver_name} />
              <DetailRow label={t("dash.shipments.facility")} value={shipment.current_facility_name} />
              <DetailRow label={t("track.lastLocation")} value={shipment.last_location} />
              <DetailRow label={t("track.lastUpdate")} value={formatDateTime(shipment.last_update_at, lang)} />
            </div>
          </Panel>

          <Panel title={t("dash.shipments.sectionRecipient")}>
            <div className="p-4">
              <DetailRow label={t("dash.shipments.recipientName")} value={shipment.recipient_name} />
              <DetailRow label={t("dash.shipments.recipientPhone")} value={shipment.recipient_phone} mono />
              <DetailRow label={t("dash.shipments.recipientEmail")} value={shipment.recipient_email} mono />
              <DetailRow label={t("dash.shipments.recipientAddress")} value={shipment.recipient_address} />
            </div>
          </Panel>

          <Panel title={t("dash.shipments.sectionSender")}>
            <div className="p-4">
              <DetailRow label={t("dash.shipments.senderName")} value={shipment.sender_name} />
              <DetailRow label={t("dash.shipments.senderPhone")} value={shipment.sender_phone} mono />
              <DetailRow label={t("dash.shipments.senderAddress")} value={shipment.sender_address} />
            </div>
          </Panel>

          <Panel title={t("dash.shipments.sectionPackage")}>
            <div className="p-4">
              <DetailRow label={t("dash.shipments.weight")} value={shipment.weight_kg ? `${formatNumber(shipment.weight_kg, lang)} kg` : ""} />
              <DetailRow label={t("dash.shipments.packageCount")} value={formatNumber(shipment.package_count, lang)} />
              <DetailRow label={t("dash.shipments.dimensions")} value={shipment.dimensions} />
              <DetailRow
                label={t("dash.shipments.declaredValue")}
                value={
                  shipment.declared_value
                    ? `${formatNumber(shipment.declared_value, lang)} ${shipment.currency || ""}`
                    : ""
                }
              />
              <DetailRow label={t("dash.shipments.contents")} value={shipment.contents} />
              <DetailRow label={t("dash.shipments.customsStatus")} value={(shipment.customs_status || "").replace(/_/g, " ")} />
              <DetailRow label={t("dash.shipments.customsReference")} value={shipment.customs_reference} mono />
              <DetailRow label={t("dash.shipments.customerEmail")} value={shipment.customer_email} mono />
            </div>
            {shipment.internal_notes ? (
              <div className="border-t border-amber-200 bg-amber-50 px-4 py-3 text-[11.5px] leading-relaxed text-amber-900">
                <span className="font-bold uppercase tracking-[0.08em]">Internal:</span> {shipment.internal_notes}
              </div>
            ) : null}
          </Panel>

          <Panel
            title={t("dash.shipments.documents")}
            action={
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-brand-orange">
                {uploading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
                <input type="file" className="hidden" onChange={upload} disabled={uploading} />
              </label>
            }
          >
            <ul className="divide-y divide-border">
              {documents.length === 0 ? (
                <li className="px-4 py-4 text-[11.5px] text-muted-foreground">{t("dash.common.none")}</li>
              ) : (
                documents.map((document, index) => (
                  <li key={`${document.path || document.file_uri || document.name}-${index}`}>
                    <button
                      type="button"
                      disabled={!document.path}
                      onClick={() => openDocument(document)}
                      className="flex w-full items-center gap-2 px-4 py-2.5 text-start text-[11.5px] text-brand-navy hover:bg-brand-cream/60"
                    >
                      <FileText className="h-3.5 w-3.5 shrink-0 text-brand-orange" />
                      <span className="truncate">{document.name}</span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          </Panel>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <Panel>
            <MovementForm
              shipment={shipment}
              facilities={facilities}
              allowedStatuses={permissions.allowedStatuses}
              onRecorded={load}
            />
          </Panel>

          <Panel title={t("track.history")}>
            <div className="p-4">
              <TrackingTimeline events={events} showInternalNotes />
            </div>
          </Panel>
        </div>
      </div>

      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t("dash.shipments.editTitle")}</DialogTitle>
          </DialogHeader>
          {saveError ? <p className="border border-red-200 bg-red-50 p-3 text-sm text-red-700">{saveError}</p> : null}
          <ShipmentForm
            initial={shipment}
            onSubmit={save}
            saving={saving}
            facilities={facilities}
            drivers={drivers}
            showStatus={!permissions.isDriverOnly}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}