import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { PageHeader, Panel } from "@/components/ops/PageHeader";
import { Field, inputClass, selectClass } from "@/components/ops/FormBits";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { opsDeleteCustomer, opsListCustomers, opsSaveCustomer, opsUpdateTicket } from "@/lib/ops-fns";
import { formatDateTime } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/ops/customers")({
  head: () => ({ meta: [{ title: "Customers — Nilebridge Operations" }] }),
  component: CustomersPage,
});

const EMPTY = {
  name: "",
  company: "",
  email: "",
  phone: "",
  country: "Egypt",
  city: "",
  address: "",
  type: "sender",
  notes: "",
};

function CustomersPage() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const [customers, setCustomers] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [reply, setReply] = useState({});

  const isAdmin = user?.role === "admin";
  const load = () =>
    opsListCustomers().then((res) => {
      setCustomers(res.items);
      setTickets(res.tickets);
    });

  useEffect(() => {
    load().catch(() => setCustomers([]));
  }, []);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await opsSaveCustomer({ data: { id: draft.id, data: draft } });
      setDraft(null);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm(t("dash.common.confirm"))) return;
    await opsDeleteCustomer({ data: { id } });
    await load();
  };

  const updateTicket = async (id, patch) => {
    await opsUpdateTicket({ data: { id, ...patch } });
    await load();
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t("dash.customers.title")} intro={t("dash.customers.intro")}>
        <button
          type="button"
          onClick={() => setDraft({ ...EMPTY })}
          className="inline-flex items-center gap-2 bg-brand-orange px-4 py-2.5 text-[12px] font-semibold text-white hover:bg-brand-orange2"
        >
          <Plus className="h-3.5 w-3.5" />
          {t("dash.customers.add")}
        </button>
      </PageHeader>

      <div className="overflow-x-auto border border-border bg-white">
        <table className="w-full min-w-[820px]">
          <thead>
            <tr className="border-b border-border bg-brand-cream/50 text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.customers.name")}</th>
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.customers.email")}</th>
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.customers.phone")}</th>
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.customers.city")}</th>
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.customers.type")}</th>
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.common.actions")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(customers ?? []).map((customer) => (
              <tr key={customer.id} className="text-[12.5px]">
                <td className="px-4 py-3">
                  <p className="font-semibold text-brand-navy">{customer.name}</p>
                  <p className="text-[11px] text-muted-foreground">{customer.company || ""}</p>
                </td>
                <td className="px-4 py-3 text-muted-foreground" dir="ltr">
                  {customer.email || "—"}
                </td>
                <td className="px-4 py-3 text-muted-foreground" dir="ltr">
                  {customer.phone || "—"}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {[customer.city, customer.country].filter(Boolean).join(", ") || "—"}
                </td>
                <td className="px-4 py-3 text-muted-foreground">{t(`dash.customers.types.${customer.type || "sender"}`)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setDraft({ ...EMPTY, ...customer })}
                      className="border border-border p-1.5 text-brand-navy hover:border-brand-navy"
                      aria-label={t("dash.common.edit")}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    {isAdmin ? (
                      <button
                        type="button"
                        onClick={() => remove(customer.id)}
                        className="border border-border p-1.5 text-muted-foreground hover:border-red-300 hover:text-red-600"
                        aria-label={t("dash.common.delete")}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {customers === null ? (
          <div className="flex items-center gap-2 px-4 py-6 text-[12px] text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-orange" />
            {t("dash.common.loading")}
          </div>
        ) : customers.length === 0 ? (
          <p className="px-4 py-8 text-[12.5px] text-muted-foreground">{t("dash.customers.none")}</p>
        ) : null}
      </div>

      <Panel title={t("dash.customers.enquiries")}>
        {tickets.length === 0 ? (
          <p className="p-4 text-[12.5px] text-muted-foreground">{t("dash.customers.noEnquiries")}</p>
        ) : (
          <ul className="divide-y divide-border">
            {tickets.map((ticket) => (
              <li key={ticket.id} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-[12.5px] font-semibold text-brand-navy">{ticket.subject}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {ticket.name} · <span dir="ltr">{ticket.email}</span>
                      {ticket.phone ? ` · ${ticket.phone}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-muted-foreground/70">
                      {formatDateTime(ticket.created_date, lang)}
                    </span>
                    <select
                      value={ticket.status}
                      onChange={(event) => updateTicket(ticket.id, { status: event.target.value })}
                      className="h-7 border border-border bg-white px-1.5 text-[11px]"
                    >
                      {["new", "in_progress", "resolved", "closed"].map((status) => (
                        <option key={status} value={status}>
                          {t(`dash.customers.ticketStatuses.${status}`)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <p className="mt-2 whitespace-pre-line text-[12px] leading-relaxed text-muted-foreground">
                  {ticket.message}
                </p>
                {ticket.admin_reply ? (
                  <p className="mt-2 border-s-2 border-brand-orange bg-brand-cream px-2.5 py-1.5 text-[11.5px] text-brand-navy/80">
                    {ticket.admin_reply}
                  </p>
                ) : null}
                <div className="mt-2 flex items-center gap-2">
                  <input
                    value={reply[ticket.id] ?? ""}
                    onChange={(event) => setReply((prev) => ({ ...prev, [ticket.id]: event.target.value }))}
                    placeholder={t("dash.customers.reply")}
                    className="h-8 flex-1 border border-border bg-white px-2 text-[11.5px]"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      const value = reply[ticket.id];
                      if (!value) return;
                      await updateTicket(ticket.id, { admin_reply: value, status: "in_progress" });
                      setReply((prev) => ({ ...prev, [ticket.id]: "" }));
                    }}
                    className="h-8 bg-brand-navy px-3 text-[11px] font-semibold text-brand-cream"
                  >
                    {t("dash.customers.reply")}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Dialog open={Boolean(draft)} onOpenChange={(open) => !open && setDraft(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{draft?.id ? t("dash.common.edit") : t("dash.customers.add")}</DialogTitle>
          </DialogHeader>
          {draft ? (
            <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
              <Field label={t("dash.customers.name")}>
                <input
                  required
                  value={draft.name}
                  onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={t("dash.customers.company")}>
                <input
                  value={draft.company}
                  onChange={(event) => setDraft({ ...draft, company: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={t("dash.customers.email")}>
                <input
                  dir="ltr"
                  type="email"
                  value={draft.email}
                  onChange={(event) => setDraft({ ...draft, email: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={t("dash.customers.phone")}>
                <input
                  dir="ltr"
                  value={draft.phone}
                  onChange={(event) => setDraft({ ...draft, phone: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={t("dash.customers.city")}>
                <input
                  value={draft.city}
                  onChange={(event) => setDraft({ ...draft, city: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={t("dash.customers.country")}>
                <input
                  value={draft.country}
                  onChange={(event) => setDraft({ ...draft, country: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={t("dash.customers.type")}>
                <select
                  value={draft.type}
                  onChange={(event) => setDraft({ ...draft, type: event.target.value })}
                  className={selectClass}
                >
                  {["sender", "recipient", "both"].map((type) => (
                    <option key={type} value={type}>
                      {t(`dash.customers.types.${type}`)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={t("dash.customers.address")} wide>
                <input
                  value={draft.address}
                  onChange={(event) => setDraft({ ...draft, address: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={t("dash.customers.notes")} wide>
                <input
                  value={draft.notes}
                  onChange={(event) => setDraft({ ...draft, notes: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <div className="flex items-center gap-2 sm:col-span-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 bg-brand-orange px-5 py-2.5 text-[12.5px] font-semibold text-white hover:bg-brand-orange2 disabled:opacity-60"
                >
                  {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                  {t("dash.common.save")}
                </button>
                <button
                  type="button"
                  onClick={() => setDraft(null)}
                  className="border border-border px-5 py-2.5 text-[12.5px] font-semibold text-brand-navy"
                >
                  {t("dash.common.cancel")}
                </button>
              </div>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}