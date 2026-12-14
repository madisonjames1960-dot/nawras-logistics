import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/ops/PageHeader";
import { Field, inputClass } from "@/components/ops/FormBits";
import { opsGetSettings, opsSaveSettings } from "@/lib/ops-fns";
import { currencies, defaultSettings } from "@/lib/content";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authed/ops/settings")({
  head: () => ({ meta: [{ title: "Settings — Nawras Operations" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { t } = useI18n();
  const [form, setForm] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [state, setState] = useState("idle");
  const [errorText, setErrorText] = useState("");

  useEffect(() => {
    opsGetSettings()
      .then(({ settings, isAdmin: admin }) => {
        setIsAdmin(admin);
        const record = settings ?? {};
        setForm({
          company_name: record.company_name ?? defaultSettings.company_name,
          support_email: record.support_email ?? defaultSettings.support_email,
          support_phone: record.support_phone ?? defaultSettings.support_phone,
          whatsapp: record.whatsapp ?? "",
          address_en: record.address?.en ?? defaultSettings.address.en,
          address_ar: record.address?.ar ?? defaultSettings.address.ar,
          hours_en: record.hours?.en ?? defaultSettings.hours.en,
          hours_ar: record.hours?.ar ?? defaultSettings.hours.ar,
          tracking_prefix: record.tracking_prefix ?? "NB",
          default_currency: record.default_currency ?? "EGP",
          default_origin_country: record.default_origin_country ?? "Egypt",
          linkedin: record.social?.linkedin ?? "",
          facebook: record.social?.facebook ?? "",
          instagram: record.social?.instagram ?? "",
          notify_customers_on_movement: record.notify_customers_on_movement !== false,
        });
      })
      .catch(() => setState("error"));
  }, []);

  const update = (key) => (event) =>
    setForm((prev) => ({
      ...prev,
      [key]: event.target.type === "checkbox" ? event.target.checked : event.target.value,
    }));

  const submit = async (event) => {
    event.preventDefault();
    setState("saving");
    setErrorText("");
    try {
      await opsSaveSettings({ data: { data: form } });
      setState("saved");
    } catch (error) {
      setErrorText(error?.message || "");
      setState("error");
    }
  };

  if (!form) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-brand-orange" />
        {t("dash.common.loading")}
      </div>
    );
  }

  return (
    <div>
      <PageHeader title={t("dash.settings.title")} intro={t("dash.settings.intro")} />

      {!isAdmin ? (
        <p className="mb-4 border border-amber-200 bg-amber-50 px-4 py-2.5 text-[12px] text-amber-900">
          {t("dash.settings.adminOnly")}
        </p>
      ) : null}

      <form onSubmit={submit} className="border border-border bg-white p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("dash.settings.companyName")} wide>
            <input value={form.company_name} onChange={update("company_name")} className={inputClass} maxLength={120} />
          </Field>
          <Field label={t("dash.settings.supportEmail")}>
            <input dir="ltr" type="email" value={form.support_email} onChange={update("support_email")} className={inputClass} />
          </Field>
          <Field label={t("dash.settings.supportPhone")}>
            <input dir="ltr" value={form.support_phone} onChange={update("support_phone")} className={inputClass} />
          </Field>
          <Field label={t("dash.settings.whatsapp")}>
            <input dir="ltr" value={form.whatsapp} onChange={update("whatsapp")} className={inputClass} />
          </Field>
          <Field label={t("dash.settings.trackingPrefix")}>
            <input value={form.tracking_prefix} onChange={update("tracking_prefix")} className={inputClass} maxLength={4} />
          </Field>
          <Field label={t("dash.settings.addressEn")}>
            <input value={form.address_en} onChange={update("address_en")} className={inputClass} />
          </Field>
          <Field label={t("dash.settings.addressAr")}>
            <input dir="rtl" value={form.address_ar} onChange={update("address_ar")} className={inputClass} />
          </Field>
          <Field label={t("dash.settings.hoursEn")}>
            <input value={form.hours_en} onChange={update("hours_en")} className={inputClass} />
          </Field>
          <Field label={t("dash.settings.hoursAr")}>
            <input dir="rtl" value={form.hours_ar} onChange={update("hours_ar")} className={inputClass} />
          </Field>
          <Field label={t("dash.settings.defaultCurrency")}>
            <select value={form.default_currency} onChange={update("default_currency")} className={inputClass}>
              {currencies.map((currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t("dash.settings.defaultOrigin")}>
            <input value={form.default_origin_country} onChange={update("default_origin_country")} className={inputClass} />
          </Field>
          <Field label="LinkedIn">
            <input dir="ltr" value={form.linkedin} onChange={update("linkedin")} className={inputClass} />
          </Field>
          <Field label="Facebook">
            <input dir="ltr" value={form.facebook} onChange={update("facebook")} className={inputClass} />
          </Field>
          <Field label="Instagram">
            <input dir="ltr" value={form.instagram} onChange={update("instagram")} className={inputClass} />
          </Field>
          <label className="flex items-center gap-2 sm:col-span-2">
            <input
              type="checkbox"
              checked={form.notify_customers_on_movement}
              onChange={update("notify_customers_on_movement")}
              className="h-4 w-4 accent-brand-orange"
            />
            <span className="text-[12.5px] text-brand-navy">{t("dash.settings.notify")}</span>
          </label>
        </div>

        <div className="mt-5 flex items-center gap-3 border-t border-border pt-4">
          <button
            type="submit"
            disabled={!isAdmin || state === "saving"}
            className="inline-flex items-center gap-2 bg-brand-orange px-5 py-2.5 text-[12.5px] font-semibold text-white hover:bg-brand-orange2 disabled:opacity-50"
          >
            {state === "saving" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            {t("dash.common.save")}
          </button>
          {state === "saved" ? (
            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-emerald-700">
              <Check className="h-4 w-4" />
              {t("dash.settings.saved")}
            </span>
          ) : null}
          {state === "error" ? (
            <span className="text-[12px] font-semibold text-red-600">
              {t("dash.common.error")}
              {errorText ? ` ${errorText}` : ""}
            </span>
          ) : null}
        </div>
      </form>
    </div>
  );
}