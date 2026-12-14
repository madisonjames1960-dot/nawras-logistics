import { useState } from "react";
import { Loader2 } from "lucide-react";
import { currencies, serviceTypes, shippingMethods } from "@/lib/content";
import { ALL_STATUSES, statusLabel } from "@/lib/statuses";
import { useI18n } from "@/lib/i18n";

const inputClass =
  "mt-1 w-full border border-border bg-white px-2.5 py-2 text-[12.5px] text-brand-navy outline-none focus:border-brand-navy";
const selectClass = `${inputClass} appearance-none`;

function Section({ title, children }) {
  return (
    <fieldset className="border-t border-border pt-4 first:border-0 first:pt-0">
      <legend className="mb-3 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-orange">{title}</legend>
      <div className="grid gap-3 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function Field({ label, children, wide }) {
  return (
    <label className={`block ${wide ? "sm:col-span-2" : ""}`}>
      <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

export function ShipmentForm({
  initial = {},
  onSubmit,
  saving = false,
  facilities = [],
  drivers = [],
  showStatus = false,
  submitLabel,
}) {
  const { t, tr, lang } = useI18n();
  const str = (key, fallback = "") => {
    const value = initial[key];
    if (value === undefined || value === null) return fallback;
    return String(value);
  };

  const [values, setValues] = useState({
    service_type: str("service_type", "domestic"),
    shipping_method: str("shipping_method", "road_freight"),
    priority: str("priority", "standard"),
    status: str("status", "created"),
    origin_country: str("origin_country", "Egypt"),
    origin_city: str("origin_city"),
    destination_country: str("destination_country", "Egypt"),
    destination_city: str("destination_city"),
    estimated_delivery: str("estimated_delivery").slice(0, 10),
    sender_name: str("sender_name"),
    sender_company: str("sender_company"),
    sender_phone: str("sender_phone"),
    sender_email: str("sender_email"),
    sender_address: str("sender_address"),
    recipient_name: str("recipient_name"),
    recipient_company: str("recipient_company"),
    recipient_phone: str("recipient_phone"),
    recipient_email: str("recipient_email"),
    recipient_address: str("recipient_address"),
    package_count: str("package_count", "1"),
    weight_kg: str("weight_kg"),
    dimensions: str("dimensions"),
    declared_value: str("declared_value"),
    currency: str("currency", "EGP"),
    contents: str("contents"),
    customs_status: str("customs_status", "not_required"),
    customs_reference: str("customs_reference"),
    assigned_driver_id: str("assigned_driver_id"),
    current_facility_id: str("current_facility_id"),
    customer_email: str("customer_email"),
    internal_notes: str("internal_notes"),
  });

  const update = (key) => (event) => setValues((prev) => ({ ...prev, [key]: event.target.value }));

  const submit = (event) => {
    event.preventDefault();
    const payload = { ...values };
    ["package_count", "weight_kg", "declared_value"].forEach((key) => {
      payload[key] = payload[key] === "" ? "" : Number(payload[key]);
    });
    if (!showStatus) delete payload.status;
    onSubmit(payload);
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <Section title={t("dash.shipments.sectionService")}>
        <Field label={t("dash.shipments.serviceType")}>
          <select value={values.service_type} onChange={update("service_type")} className={selectClass}>
            {serviceTypes.map((option) => (
              <option key={option.value} value={option.value}>
                {tr(option)}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t("dash.shipments.shippingMethod")}>
          <select value={values.shipping_method} onChange={update("shipping_method")} className={selectClass}>
            {shippingMethods.map((option) => (
              <option key={option.value} value={option.value}>
                {tr(option)}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t("dash.shipments.originCountry")}>
          <input value={values.origin_country} onChange={update("origin_country")} className={inputClass} maxLength={80} />
        </Field>
        <Field label={t("dash.shipments.originCity")}>
          <input value={values.origin_city} onChange={update("origin_city")} className={inputClass} maxLength={80} />
        </Field>
        <Field label={t("dash.shipments.destinationCountry")}>
          <input
            value={values.destination_country}
            onChange={update("destination_country")}
            className={inputClass}
            maxLength={80}
          />
        </Field>
        <Field label={t("dash.shipments.destinationCity")}>
          <input
            value={values.destination_city}
            onChange={update("destination_city")}
            className={inputClass}
            maxLength={80}
          />
        </Field>
        <Field label={t("dash.shipments.estimatedDelivery")}>
          <input type="date" value={values.estimated_delivery} onChange={update("estimated_delivery")} className={inputClass} />
        </Field>
        {showStatus ? (
          <Field label={t("dash.shipments.status")}>
            <select value={values.status} onChange={update("status")} className={selectClass}>
              {ALL_STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {statusLabel(status.value, lang)}
                </option>
              ))}
            </select>
          </Field>
        ) : null}
      </Section>

      <Section title={t("dash.shipments.sectionSender")}>
        <Field label={t("dash.shipments.senderName")}>
          <input value={values.sender_name} onChange={update("sender_name")} className={inputClass} maxLength={120} />
        </Field>
        <Field label={t("dash.shipments.senderCompany")}>
          <input value={values.sender_company} onChange={update("sender_company")} className={inputClass} maxLength={120} />
        </Field>
        <Field label={t("dash.shipments.senderPhone")}>
          <input dir="ltr" value={values.sender_phone} onChange={update("sender_phone")} className={inputClass} maxLength={40} />
        </Field>
        <Field label={t("dash.shipments.senderEmail")}>
          <input dir="ltr" type="email" value={values.sender_email} onChange={update("sender_email")} className={inputClass} maxLength={160} />
        </Field>
        <Field label={t("dash.shipments.senderAddress")} wide>
          <input value={values.sender_address} onChange={update("sender_address")} className={inputClass} maxLength={240} />
        </Field>
      </Section>

      <Section title={t("dash.shipments.sectionRecipient")}>
        <Field label={t("dash.shipments.recipientName")}>
          <input required value={values.recipient_name} onChange={update("recipient_name")} className={inputClass} maxLength={120} />
        </Field>
        <Field label={t("dash.shipments.recipientCompany")}>
          <input value={values.recipient_company} onChange={update("recipient_company")} className={inputClass} maxLength={120} />
        </Field>
        <Field label={t("dash.shipments.recipientPhone")}>
          <input dir="ltr" value={values.recipient_phone} onChange={update("recipient_phone")} className={inputClass} maxLength={40} />
        </Field>
        <Field label={t("dash.shipments.recipientEmail")}>
          <input
            dir="ltr"
            type="email"
            value={values.recipient_email}
            onChange={update("recipient_email")}
            className={inputClass}
            maxLength={160}
          />
        </Field>
        <Field label={t("dash.shipments.recipientAddress")} wide>
          <input value={values.recipient_address} onChange={update("recipient_address")} className={inputClass} maxLength={240} />
        </Field>
      </Section>

      <Section title={t("dash.shipments.sectionPackage")}>
        <Field label={t("dash.shipments.packageCount")}>
          <input type="number" min="0" value={values.package_count} onChange={update("package_count")} className={inputClass} />
        </Field>
        <Field label={t("dash.shipments.weight")}>
          <input type="number" min="0" step="0.1" value={values.weight_kg} onChange={update("weight_kg")} className={inputClass} />
        </Field>
        <Field label={t("dash.shipments.dimensions")}>
          <input value={values.dimensions} onChange={update("dimensions")} className={inputClass} maxLength={80} />
        </Field>
        <Field label={t("dash.shipments.contents")}>
          <input value={values.contents} onChange={update("contents")} className={inputClass} maxLength={200} />
        </Field>
        <Field label={t("dash.shipments.declaredValue")}>
          <input type="number" min="0" step="0.01" value={values.declared_value} onChange={update("declared_value")} className={inputClass} />
        </Field>
        <Field label={t("dash.shipments.currency")}>
          <select value={values.currency} onChange={update("currency")} className={selectClass}>
            {currencies.map((currency) => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>
        </Field>
      </Section>

      <Section title={t("dash.shipments.sectionCustoms")}>
        <Field label={t("dash.shipments.customsStatus")}>
          <select value={values.customs_status} onChange={update("customs_status")} className={selectClass}>
            {["not_required", "pending", "in_clearance", "cleared", "held"].map((value) => (
              <option key={value} value={value}>
                {value.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t("dash.shipments.customsReference")}>
          <input value={values.customs_reference} onChange={update("customs_reference")} className={inputClass} maxLength={60} />
        </Field>
      </Section>

      <Section title={t("dash.shipments.sectionAssignment")}>
        <Field label={t("dash.shipments.driver")}>
          <select value={values.assigned_driver_id} onChange={update("assigned_driver_id")} className={selectClass}>
            <option value="">{t("dash.common.none")}</option>
            {drivers.map((driver) => (
              <option key={driver.id} value={driver.id}>
                {driver.full_name}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t("dash.shipments.facility")}>
          <select value={values.current_facility_id} onChange={update("current_facility_id")} className={selectClass}>
            <option value="">{t("dash.common.none")}</option>
            {facilities.map((facility) => (
              <option key={facility.id} value={facility.id}>
                {facility.name}
                {facility.city ? ` — ${facility.city}` : ""}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t("dash.shipments.customerEmail")}>
          <input
            dir="ltr"
            type="email"
            value={values.customer_email}
            onChange={update("customer_email")}
            className={inputClass}
            maxLength={160}
          />
        </Field>
        <Field label={t("dash.shipments.internalNotes")}>
          <input value={values.internal_notes} onChange={update("internal_notes")} className={inputClass} maxLength={600} />
        </Field>
      </Section>

      <div className="flex items-center gap-2 border-t border-border pt-4">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-brand-orange px-5 py-2.5 text-[12.5px] font-semibold text-white hover:bg-brand-orange2 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
          {submitLabel || t("dash.common.save")}
        </button>
      </div>
    </form>
  );
}