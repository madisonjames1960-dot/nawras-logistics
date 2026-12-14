import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { submitEnquiry } from "@/lib/server-fns";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/AuthContext";
import { formatDateTime } from "@/lib/format";

export const Route = createFileRoute("/_authed/portal/support")({
  head: () => ({ meta: [{ title: "Support — Nilebridge" }] }),
  component: SupportPage,
});

const inputClass =
  "mt-1.5 w-full border border-border bg-white px-3 py-2.5 text-[13px] text-brand-navy outline-none focus:border-brand-navy";

function SupportPage() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const [form, setForm] = useState({ subject: "", message: "" });
  const [state, setState] = useState("idle");
  const [tickets, setTickets] = useState([]);

  const load = () => base44.entities.SupportTicket.list("-created_date", 20).then(setTickets);

  useEffect(() => {
    load();
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setState("saving");
    try {
      await submitEnquiry({
        data: {
          name: user?.full_name || user?.email || "Customer",
          email: user?.email,
          subject: form.subject,
          message: form.message,
          type: "shipment",
          source: "portal",
        },
      });
      setForm({ subject: "", message: "" });
      setState("sent");
      await load();
    } catch (error) {
      setState("error");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <h1 className="text-2xl font-extrabold text-brand-navy">{t("dash.portal.supportTitle")}</h1>
        <p className="mt-1.5 text-[13px] text-muted-foreground">{t("dash.portal.supportIntro")}</p>

        {state === "sent" ? (
          <div className="mt-5 flex items-center gap-2 border border-emerald-200 bg-emerald-50 p-5 text-[13px] font-semibold text-emerald-800">
            <Check className="h-4 w-4" />
            {t("dash.portal.sent")}
          </div>
        ) : (
          <form onSubmit={submit} className="mt-5 grid gap-4 border border-border bg-white p-6">
            <label className="block">
              <span className="field-label">{t("dash.portal.subject")}</span>
              <input
                required
                value={form.subject}
                onChange={(event) => setForm((prev) => ({ ...prev, subject: event.target.value }))}
                className={inputClass}
                maxLength={160}
              />
            </label>
            <label className="block">
              <span className="field-label">{t("dash.portal.message")}</span>
              <textarea
                required
                rows={5}
                value={form.message}
                onChange={(event) => setForm((prev) => ({ ...prev, message: event.target.value }))}
                className={`${inputClass} resize-y`}
                maxLength={4000}
              />
            </label>
            {state === "error" ? <p className="text-[12px] font-semibold text-red-600">{t("dash.common.error")}</p> : null}
            <div>
              <button
                type="submit"
                disabled={state === "saving"}
                className="inline-flex items-center gap-2 bg-brand-orange px-5 py-2.5 text-[12.5px] font-semibold text-white hover:bg-brand-orange2 disabled:opacity-60"
              >
                {state === "saving" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                {t("dash.portal.send")}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="lg:col-span-5">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          {t("dash.portal.myTickets")}
        </h2>
        <div className="mt-4 border border-border bg-white">
          {tickets.length === 0 ? (
            <p className="p-5 text-[12.5px] text-muted-foreground">{t("dash.portal.noTickets")}</p>
          ) : (
            <ul className="divide-y divide-border">
              {tickets.map((ticket) => (
                <li key={ticket.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[12.5px] font-semibold text-brand-navy">{ticket.subject}</p>
                    <span className="shrink-0 bg-secondary px-1.5 py-0.5 text-[9.5px] uppercase tracking-[0.1em] text-brand-navy/70">
                      {t(`dash.customers.ticketStatuses.${ticket.status}`)}
                    </span>
                  </div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">{ticket.message}</p>
                  {ticket.admin_reply ? (
                    <p className="mt-2 border-s-2 border-brand-orange bg-brand-cream px-2.5 py-1.5 text-[11.5px] text-brand-navy/80">
                      {ticket.admin_reply}
                    </p>
                  ) : null}
                  <p className="mt-1.5 font-mono text-[10px] text-muted-foreground/70">
                    {formatDateTime(ticket.created_date, lang)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}