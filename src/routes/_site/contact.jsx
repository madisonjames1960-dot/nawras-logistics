import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Loader2, Mail, MapPin, Phone, Clock } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { submitEnquiry } from "@/lib/server-fns";
import { useI18n } from "@/lib/i18n";
import { useSiteSettings } from "@/lib/useSiteSettings";
import { images } from "@/lib/content";

export const Route = createFileRoute("/_site/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Nilebridge Logistics" },
      { name: "description", content: "Contact the Nilebridge team about a shipment, a quote or a claim." },
    ],
  }),
  component: ContactPage,
});

const EMPTY = { name: "", email: "", phone: "", subject: "", message: "", type: "general" };

function ContactPage() {
  const { t, tr } = useI18n();
  const settings = useSiteSettings();
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState({ state: "idle", reference: "", error: "" });

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setStatus({ state: "saving", reference: "", error: "" });
    try {
      const result = await submitEnquiry({ data: { ...form, source: "website" } });
      setStatus({ state: "sent", reference: result.reference, error: "" });
      setForm(EMPTY);
    } catch (error) {
      setStatus({ state: "error", reference: "", error: error?.message || t("contact.error") });
    }
  };

  const inputClass =
    "mt-1.5 w-full border border-border bg-white px-3 py-2.5 text-[13.5px] text-brand-navy outline-none transition-colors focus:border-brand-navy";

  return (
    <>
      <PageHero eyebrow={t("contact.eyebrow")} title={t("contact.title")} intro={t("contact.intro")} image={images.terminal} />

      <section className="bg-background py-14 lg:py-20">
        <div className="shell grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <div className="border border-border bg-white p-6 sm:p-8">
              <h2 className="text-xl font-bold text-brand-navy">{t("contact.formTitle")}</h2>

              {status.state === "sent" ? (
                <div className="mt-6 border border-emerald-200 bg-emerald-50 p-6">
                  <div className="flex items-center gap-2 text-emerald-800">
                    <Check className="h-5 w-5" />
                    <p className="font-semibold">{t("contact.successTitle")}</p>
                  </div>
                  <p className="mt-2 text-[13px] text-emerald-800/80">{t("contact.successText")}</p>
                  <p className="mt-3 font-mono text-[12px] text-emerald-900">REF: {status.reference}</p>
                  <button
                    type="button"
                    onClick={() => setStatus({ state: "idle", reference: "", error: "" })}
                    className="mt-5 border border-emerald-300 px-4 py-2 text-[12px] font-semibold text-emerald-900"
                  >
                    {t("contact.another")}
                  </button>
                </div>
              ) : (
                <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="field-label">{t("contact.name")}</span>
                    <input required value={form.name} onChange={update("name")} className={inputClass} maxLength={120} />
                  </label>
                  <label className="block">
                    <span className="field-label">{t("contact.email")}</span>
                    <input
                      required
                      type="email"
                      dir="ltr"
                      value={form.email}
                      onChange={update("email")}
                      className={inputClass}
                      maxLength={160}
                    />
                  </label>
                  <label className="block">
                    <span className="field-label">{t("contact.phone")}</span>
                    <input dir="ltr" value={form.phone} onChange={update("phone")} className={inputClass} maxLength={40} />
                  </label>
                  <label className="block">
                    <span className="field-label">{t("contact.type")}</span>
                    <select value={form.type} onChange={update("type")} className={inputClass}>
                      {["general", "quote", "shipment", "claim"].map((type) => (
                        <option key={type} value={type}>
                          {t(`contact.types.${type}`)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="field-label">{t("contact.subject")}</span>
                    <input required value={form.subject} onChange={update("subject")} className={inputClass} maxLength={160} />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="field-label">{t("contact.message")}</span>
                    <textarea
                      required
                      rows={5}
                      value={form.message}
                      onChange={update("message")}
                      className={`${inputClass} resize-y`}
                      maxLength={4000}
                    />
                  </label>

                  {status.state === "error" ? (
                    <p className="sm:col-span-2 border border-red-200 bg-red-50 px-3 py-2 text-[12.5px] text-red-700">
                      {status.error}
                    </p>
                  ) : null}

                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      disabled={status.state === "saving"}
                      className="inline-flex items-center gap-2 bg-brand-orange px-6 py-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-brand-orange2 disabled:opacity-60"
                    >
                      {status.state === "saving" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                      {t("contact.submit")}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="border border-border bg-brand-cream p-6 sm:p-8">
              <h2 className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {t("contact.infoTitle")}
              </h2>
              <ul className="mt-5 space-y-5 text-[13.5px] text-brand-navy/85">
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" />
                  <span>{tr(settings.address)}</span>
                </li>
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" />
                  <a href={`tel:${settings.support_phone.replace(/\s/g, "")}`} dir="ltr">
                    {settings.support_phone}
                  </a>
                </li>
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" />
                  <a href={`mailto:${settings.support_email}`} dir="ltr">
                    {settings.support_email}
                  </a>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" />
                  <span>{tr(settings.hours)}</span>
                </li>
              </ul>
              <p className="mt-6 border-t border-border pt-4 text-[12px] text-muted-foreground">
                {t("contact.responseTime")}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}