import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ops/PageHeader";
import { Field, inputClass, selectClass } from "@/components/ops/FormBits";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { opsDeleteFacility, opsListFacilities, opsSaveFacility } from "@/lib/ops-fns";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/ops/facilities")({
  head: () => ({ meta: [{ title: "Facilities — Nilebridge Operations" }] }),
  component: FacilitiesPage,
});

const EMPTY = {
  name: "",
  code: "",
  type: "hub",
  city: "",
  country: "Egypt",
  address: "",
  phone: "",
  contact_name: "",
  lat: "",
  lng: "",
  is_active: true,
};

function FacilitiesPage() {
  const { t } = useI18n();
  const { user } = useAuth();
  const [items, setItems] = useState(null);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);

  const isAdmin = user?.role === "admin";
  const load = () => opsListFacilities().then((res) => setItems(res.items));

  useEffect(() => {
    load().catch(() => setItems([]));
  }, []);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await opsSaveFacility({ data: { id: draft.id, data: draft } });
      setDraft(null);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm(t("dash.common.confirm"))) return;
    await opsDeleteFacility({ data: { id } });
    await load();
  };

  return (
    <div>
      <PageHeader title={t("dash.facilities.title")} intro={t("dash.facilities.intro")}>
        {isAdmin ? (
          <button
            type="button"
            onClick={() => setDraft({ ...EMPTY })}
            className="inline-flex items-center gap-2 bg-brand-orange px-4 py-2.5 text-[12px] font-semibold text-white hover:bg-brand-orange2"
          >
            <Plus className="h-3.5 w-3.5" />
            {t("dash.facilities.add")}
          </button>
        ) : null}
      </PageHeader>

      <div className="overflow-x-auto border border-border bg-white">
        <table className="w-full min-w-[760px]">
          <thead>
            <tr className="border-b border-border bg-brand-cream/50 text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.facilities.name")}</th>
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.facilities.code")}</th>
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.facilities.type")}</th>
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.facilities.city")}</th>
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.facilities.contact")}</th>
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.common.actions")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(items ?? []).map((facility) => (
              <tr key={facility.id} className="text-[12.5px]">
                <td className="px-4 py-3">
                  <p className="font-semibold text-brand-navy">{facility.name}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {facility.is_active === false ? t("dash.facilities.inactive") : t("dash.facilities.active")}
                  </p>
                </td>
                <td className="px-4 py-3 font-mono text-[11.5px] text-muted-foreground">{facility.code || "—"}</td>
                <td className="px-4 py-3 text-muted-foreground">{t(`dash.facilities.types.${facility.type}`)}</td>
                <td className="px-4 py-3 text-muted-foreground">
                  {[facility.city, facility.country].filter(Boolean).join(", ")}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  <p>{facility.contact_name || "—"}</p>
                  <p className="text-[11px]" dir="ltr">
                    {facility.phone || ""}
                  </p>
                </td>
                <td className="px-4 py-3">
                  {isAdmin ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setDraft({ ...EMPTY, ...facility, lat: facility.lat ?? "", lng: facility.lng ?? "" })}
                        className="border border-border p-1.5 text-brand-navy hover:border-brand-navy"
                        aria-label={t("dash.common.edit")}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(facility.id)}
                        className="border border-border p-1.5 text-muted-foreground hover:border-red-300 hover:text-red-600"
                        aria-label={t("dash.common.delete")}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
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
          <p className="px-4 py-8 text-[12.5px] text-muted-foreground">{t("dash.facilities.none")}</p>
        ) : null}
      </div>

      <Dialog open={Boolean(draft)} onOpenChange={(open) => !open && setDraft(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{draft?.id ? t("dash.common.edit") : t("dash.facilities.add")}</DialogTitle>
          </DialogHeader>
          {draft ? (
            <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
              <Field label={t("dash.facilities.name")}>
                <input
                  required
                  value={draft.name}
                  onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={t("dash.facilities.code")}>
                <input
                  value={draft.code}
                  onChange={(event) => setDraft({ ...draft, code: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={t("dash.facilities.type")}>
                <select
                  value={draft.type}
                  onChange={(event) => setDraft({ ...draft, type: event.target.value })}
                  className={selectClass}
                >
                  {["hub", "warehouse", "distribution_center", "airport_office"].map((type) => (
                    <option key={type} value={type}>
                      {t(`dash.facilities.types.${type}`)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={t("dash.facilities.city")}>
                <input
                  value={draft.city}
                  onChange={(event) => setDraft({ ...draft, city: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={t("dash.facilities.country")}>
                <input
                  value={draft.country}
                  onChange={(event) => setDraft({ ...draft, country: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={t("dash.facilities.phone")}>
                <input
                  dir="ltr"
                  value={draft.phone}
                  onChange={(event) => setDraft({ ...draft, phone: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={t("dash.facilities.contact")}>
                <input
                  value={draft.contact_name}
                  onChange={(event) => setDraft({ ...draft, contact_name: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={t("dash.facilities.address")}>
                <input
                  value={draft.address}
                  onChange={(event) => setDraft({ ...draft, address: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={t("dash.facilities.lat")}>
                <input
                  type="number"
                  step="0.0001"
                  value={draft.lat}
                  onChange={(event) => setDraft({ ...draft, lat: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label={t("dash.facilities.lng")}>
                <input
                  type="number"
                  step="0.0001"
                  value={draft.lng}
                  onChange={(event) => setDraft({ ...draft, lng: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <label className="flex items-center gap-2 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={draft.is_active !== false}
                  onChange={(event) => setDraft({ ...draft, is_active: event.target.checked })}
                  className="h-4 w-4 accent-brand-orange"
                />
                <span className="text-[12px] text-brand-navy">{t("dash.facilities.active")}</span>
              </label>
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