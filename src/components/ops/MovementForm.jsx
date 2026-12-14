import { useState } from "react";
import { Loader2 } from "lucide-react";
import { opsAddMovement } from "@/lib/ops-fns";
import { statusLabel } from "@/lib/statuses";
import { toDateTimeInputValue } from "@/lib/format";
import { useI18n } from "@/lib/i18n";

const inputClass =
  "mt-1 w-full border border-border bg-white px-2.5 py-2 text-[12.5px] text-brand-navy outline-none focus:border-brand-navy";

export function MovementForm({ shipment, facilities = [], allowedStatuses = [], onRecorded }) {
  const { t, lang } = useI18n();
  const [values, setValues] = useState({
    status: allowedStatuses.includes("out_for_delivery") ? "out_for_delivery" : allowedStatuses[0] ?? shipment.status,
    facility_id: shipment.current_facility_id || "",
    location: "",
    occurred_at: toDateTimeInputValue(new Date()),
    description: "",
    internal_note: "",
  });
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");

  const update = (key) => (event) => setValues((prev) => ({ ...prev, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setState("saving");
    setError("");
    try {
      await opsAddMovement({
        data: {
          shipment_id: shipment.id,
          status: values.status,
          facility_id: values.facility_id,
          location: values.location,
          occurred_at: values.occurred_at ? new Date(values.occurred_at).toISOString() : "",
          description: values.description,
          internal_note: values.internal_note,
        },
      });
      setState("saved");
      setValues((prev) => ({ ...prev, location: "", description: "", internal_note: "" }));
      onRecorded?.();
    } catch (caught) {
      setState("error");
      setError(caught?.message || t("dash.common.error"));
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 p-4">
      <div>
        <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-navy">{t("dash.movement.title")}</h2>
        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{t("dash.movement.intro")}</p>
      </div>

      <div className="border border-border bg-brand-cream/60 px-3 py-2">
        <p className="text-[9.5px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
          {t("dash.movement.previous")}
        </p>
        <p className="mt-0.5 text-[12px] font-semibold text-brand-navy">{shipment.last_location || "—"}</p>
      </div>

      <label className="block">
        <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
          {t("dash.movement.status")}
        </span>
        <select value={values.status} onChange={update("status")} className={inputClass}>
          {allowedStatuses.map((value) => (
            <option key={value} value={value}>
              {statusLabel(value, lang)}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
          {t("dash.movement.facility")}
        </span>
        <select value={values.facility_id} onChange={update("facility_id")} className={inputClass}>
          <option value="">{t("dash.common.none")}</option>
          {facilities.map((facility) => (
            <option key={facility.id} value={facility.id}>
              {facility.name}
              {facility.city ? ` — ${facility.city}` : ""}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
          {t("dash.movement.newLocation")}
        </span>
        <input
          value={values.location}
          onChange={update("location")}
          placeholder={t("dash.movement.locationPlaceholder")}
          className={inputClass}
          maxLength={160}
        />
      </label>

      <label className="block">
        <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
          {t("dash.movement.occurredAt")}
        </span>
        <input type="datetime-local" value={values.occurred_at} onChange={update("occurred_at")} className={inputClass} />
      </label>

      <label className="block">
        <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
          {t("dash.movement.publicNote")}
        </span>
        <textarea rows={2} value={values.description} onChange={update("description")} className={inputClass} maxLength={600} />
      </label>

      <label className="block">
        <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
          {t("dash.movement.internalNote")}
        </span>
        <textarea
          rows={2}
          value={values.internal_note}
          onChange={update("internal_note")}
          className={`${inputClass} border-amber-200 bg-amber-50/50`}
          maxLength={600}
        />
      </label>

      {error ? <p className="text-[11.5px] font-semibold text-red-600">{error}</p> : null}
      {state === "saved" ? <p className="text-[11.5px] font-semibold text-emerald-700">{t("dash.movement.recorded")}</p> : null}

      <button
        type="submit"
        disabled={state === "saving"}
        className="inline-flex w-full items-center justify-center gap-2 bg-brand-navy px-4 py-2.5 text-[12.5px] font-semibold text-brand-cream hover:bg-brand-navy2 disabled:opacity-60"
      >
        {state === "saving" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
        {t("dash.movement.record")}
      </button>
    </form>
  );
}