import { useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";

const EMPTY = {
  label: "",
  contact_name: "",
  phone: "",
  address_line: "",
  city: "",
  country: "Egypt",
  postal_code: "",
  is_default: false,
};

const inputClass =
  "mt-1.5 w-full border border-border bg-white px-3 py-2.5 text-[13px] text-brand-navy outline-none focus:border-brand-navy";

export function AddressForm({ labels, initial, onSubmit, onCancel, saving }) {
  const [form, setForm] = useState(initial ?? EMPTY);
  const update = (field) => (event) =>
    setForm((prev) => ({ ...prev, [field]: field === "is_default" ? event.target.checked : event.target.value }));

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(form);
      }}
      className="grid gap-4 border border-border bg-white p-5 sm:grid-cols-2"
    >
      <label className="block">
        <span className="field-label">{labels.label}</span>
        <input required value={form.label} onChange={update("label")} className={inputClass} maxLength={60} />
      </label>
      <label className="block">
        <span className="field-label">{labels.contactName}</span>
        <input value={form.contact_name} onChange={update("contact_name")} className={inputClass} maxLength={120} />
      </label>
      <label className="block">
        <span className="field-label">{labels.phone}</span>
        <input dir="ltr" value={form.phone} onChange={update("phone")} className={inputClass} maxLength={40} />
      </label>
      <label className="block">
        <span className="field-label">{labels.city}</span>
        <input value={form.city} onChange={update("city")} className={inputClass} maxLength={80} />
      </label>
      <label className="block sm:col-span-2">
        <span className="field-label">{labels.addressLine}</span>
        <input required value={form.address_line} onChange={update("address_line")} className={inputClass} maxLength={240} />
      </label>
      <label className="block">
        <span className="field-label">{labels.country}</span>
        <input value={form.country} onChange={update("country")} className={inputClass} maxLength={80} />
      </label>
      <label className="block">
        <span className="field-label">{labels.postalCode}</span>
        <input dir="ltr" value={form.postal_code} onChange={update("postal_code")} className={inputClass} maxLength={20} />
      </label>
      <label className="flex items-center gap-2 sm:col-span-2">
        <input type="checkbox" checked={Boolean(form.is_default)} onChange={update("is_default")} className="h-4 w-4 accent-brand-orange" />
        <span className="text-[12.5px] text-brand-navy">{labels.defaultAddress}</span>
      </label>
      <div className="flex items-center gap-2 sm:col-span-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-brand-orange px-5 py-2.5 text-[12.5px] font-semibold text-white hover:bg-brand-orange2 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
          {labels.save}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-2 border border-border px-5 py-2.5 text-[12.5px] font-semibold text-brand-navy"
        >
          {labels.cancel}
        </button>
      </div>
    </form>
  );
}

export function AddressCard({ address, labels, onEdit, onDelete }) {
  return (
    <div className="border border-border bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-bold text-brand-navy">
            {address.label}
            {address.is_default ? (
              <span className="ms-2 bg-brand-navy px-1.5 py-0.5 text-[9px] uppercase tracking-[0.1em] text-brand-cream">
                {labels.defaultAddress}
              </span>
            ) : null}
          </p>
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">{address.contact_name || "—"}</p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
            {address.address_line}
            {address.city ? `, ${address.city}` : ""}
            {address.country ? `, ${address.country}` : ""}
          </p>
          {address.phone ? (
            <p className="mt-1 text-[12px] text-muted-foreground" dir="ltr">
              {address.phone}
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onEdit}
            className="border border-border px-2.5 py-1.5 text-[11px] font-semibold text-brand-navy hover:border-brand-navy"
          >
            {labels.edit}
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={labels.delete}
            className="border border-border p-1.5 text-muted-foreground hover:border-red-300 hover:text-red-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}