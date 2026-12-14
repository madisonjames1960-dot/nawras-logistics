import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ops/PageHeader";
import { Field, inputClass, selectClass } from "@/components/ops/FormBits";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { opsDeleteDriver, opsListDrivers, opsListFacilities, opsSaveDriver } from "@/lib/ops-fns";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/ops/drivers")({
  head: () => ({ meta: [{ title: "Drivers — Nilebridge Operations" }] }),
  component: DriversPage,
});

const EMPTY = {
  full_name: "",
  phone: "",
  email: "",
  license_number: "",
  vehicle_type: "",
  vehicle_plate: "",
  status: "available",
  facility_id: "",
  user_email: "",
  notes: "",
  is_active: true,
};

function DriversPage() {
  const { t } = useI18n();
  const { user } = useAuth();
  const [items, setItems] = useState(null);
  const [facilities, setFacilities] = useState([]);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);

  const isAdmin = user?.role === "admin";
  const canEdit = isAdmin || user?.staff_role === "operations";
  const load = () => opsListDrivers().then((res) => setItems(res.items));

  useEffect(() => {
    load().catch(() => setItems([]));
    opsListFacilities()
      .then((res) => setFacilities(res.items))
      .catch(() => {});
  }, []);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const facility = facilities.find((item) => item.id === draft.facility_id);
      await opsSaveDriver({ data: { id: draft.id, data: { ...draft, facility_name: facility?.name || "" } } });
      setDraft(null);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm(t("dash.common.confirm"))) return;
    await opsDeleteDriver({ data: { id } });
    await load();
  };

  return (
    <div>
      <PageHeader title={t("dash.drivers.title")} intro={t("dash.drivers.intro")}>
        {canEdit ? (
          <button
            type="button"
            onClick={() => setDraft({ ...EMPTY })}
            className="inline-flex items-center gap-2 bg-brand-orange px-4 py-2.5 text-[12px] font-semibold text-white hover:bg-brand-orange2"
          >
            <Plus className="h-3.5 w-3.5" />
            {t("dash.drivers.add")}
          </button>
        ) : null}
      </PageHeader>

      <div className="overflow-x-auto border border-border bg-white">
        <table className="w-full min-w-[820px]">
          <thead>
            <tr className="border-b border-border bg-brand-cream/50 text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.drivers.name")}</th>
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.drivers.phone")}</th>
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.drivers.vehicle")}</th>
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.drivers.facility")}</th>
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.drivers.status")}</th>
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.common.actions")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(items ?? []).map((driver) => (
              <tr key={driver.id} className="text-[12.5px]">
                <td className="px-4 py-3">
                  <p className="font-semibold text-brand-navy">{driver.full_name}</p>
                  <p className="text-[11px] text-muted-foreground" dir="ltr">
                    {driver.email || driver.user_email || ""}
                  </p>
                </td>
                <td className="px-4 py-3 text-muted-foreground" dir="ltr">
                  {driver.phone || "—"}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {[driver.vehicle_type, driver.vehicle_plate].filter(Boolean).join(" · ") || "—"}
                </td>
                <td className="px-4 py-3 text-muted-foreground">{driver.facility_name || "—"}</td>
                <td className="px-4 py-3">
                  <span className="border border-border px-1.5 py-0.5 text-[10px] uppercase tracking-[0.08em] text-brand-navy">
                    {t(`dash.drivers.statuses.${driver.status || "available"}`)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {canEdit ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setDraft({ ...EMPTY, ...driver })}
                        className="border border-border p-1.5 text-brand-navy hover:border-brand-navy"
                        aria-label={t("dash.common.edit")}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      {isAdmin ? (
                        <button
                          type="button"
                          onClick={() => remove(driver.id)}
                          className="border border-border p-1.5 text-muted-foreground hover:border-red-300 hover:text-red-600"
                          aria-label={t("dash.common.delete")}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items === null ? (
          <div className="flex items-center gap-2 px-4 py-6 text-[12px] text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-orange" />
            {t("dash.common.loading")}
          </div>
        ) : items.length === 0 ? (
          <p className="px-4 py-8 text-[12.5px] text-muted-foreground">{t("dash.drivers.none")}</p>
        ) : null}
      </div>

      <Dialog open={Boolean(draft)} onOpenChange={(open) => !open && setDraft(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{draft?.id ? t("dash.common.edit") : t("dash.drivers.add")}</DialogTitle>
          </DialogHeader>
          {draft ? (
            <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
              <Field label={t("dash.drivers.name")}>
                <input
                  required
                  value={draft.full_name}
                  onChange={(event) => setDraft({ ...draft, full_name: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={t("dash.drivers.phone")}>
                <input
                  dir="ltr"
                  value={draft.phone}
                  onChange={(event) => setDraft({ ...draft, phone: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={t("dash.drivers.email")}>
                <input
                  dir="ltr"
                  type="email"
                  value={draft.email}
                  onChange={(event) => setDraft({ ...draft, email: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={t("dash.drivers.license")}>
                <input
                  value={draft.license_number}
                  onChange={(event) => setDraft({ ...draft, license_number: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={t("dash.drivers.vehicle")}>
                <input
                  value={draft.vehicle_type}
                  onChange={(event) => setDraft({ ...draft, vehicle_type: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={t("dash.drivers.plate")}>
                <input
                  value={draft.vehicle_plate}
                  onChange={(event) => setDraft({ ...draft, vehicle_plate: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={t("dash.drivers.facility")}>
                <select
                  value={draft.facility_id}
                  onChange={(event) => setDraft({ ...draft, facility_id: event.target.value })}
                  className={selectClass}
                >
                  <option value="">{t("dash.common.none")}</option>
                  {facilities.map((facility) => (
                    <option key={facility.id} value={facility.id}>
                      {facility.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={t("dash.drivers.status")}>
                <select
                  value={draft.status}
                  onChange={(event) => setDraft({ ...draft, status: event.target.value })}
                  className={selectClass}
                >
                  {["available", "on_route", "off_duty"].map((status) => (
                    <option key={status} value={status}>
                      {t(`dash.drivers.statuses.${status}`)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={t("dash.drivers.account")} wide>
                <input
                  dir="ltr"
                  type="email"
                  value={draft.user_email}
                  onChange={(event) => setDraft({ ...draft, user_email: event.target.value })}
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