import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Loader2, Plus } from "lucide-react";
import { AddressCard, AddressForm } from "@/components/portal/AddressForm";
import { base44 } from "@/api/base44Client";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authed/portal/addresses")({
  head: () => ({ meta: [{ title: "Saved addresses — Nilebridge" }] }),
  component: AddressesPage,
});

function AddressesPage() {
  const { t } = useI18n();
  const [items, setItems] = useState(null);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const labels = {
    label: t("dash.portal.label"),
    contactName: t("dash.portal.contactName"),
    phone: t("dash.portal.phone"),
    addressLine: t("dash.portal.addressLine"),
    city: t("dash.portal.city"),
    country: t("dash.portal.country"),
    postalCode: t("dash.portal.postalCode"),
    defaultAddress: t("dash.portal.defaultAddress"),
    save: t("dash.common.save"),
    cancel: t("dash.common.cancel"),
    edit: t("dash.common.edit"),
    delete: t("dash.common.delete"),
  };

  const load = () => base44.entities.SavedAddress.list("-created_date", 50).then((rows) => setItems(rows));

  useEffect(() => {
    load();
  }, []);

  const save = async (values) => {
    setSaving(true);
    try {
      if (editing?.id) await base44.entities.SavedAddress.update(editing.id, values);
      else await base44.entities.SavedAddress.create(values);
      setEditing(null);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    await base44.entities.SavedAddress.delete(id);
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-navy">{t("dash.portal.addressesTitle")}</h1>
          <p className="mt-1.5 text-[13px] text-muted-foreground">{t("dash.portal.addressesIntro")}</p>
        </div>
        {!editing ? (
          <button
            type="button"
            onClick={() => setEditing({})}
            className="inline-flex items-center gap-2 self-start bg-brand-navy px-4 py-2.5 text-[12px] font-semibold text-brand-cream hover:bg-brand-navy2"
          >
            <Plus className="h-4 w-4" />
            {t("dash.portal.addAddress")}
          </button>
        ) : null}
      </div>

      {editing ? (
        <AddressForm
          labels={labels}
          initial={editing.id ? editing : undefined}
          onSubmit={save}
          onCancel={() => setEditing(null)}
          saving={saving}
        />
      ) : null}

      {items === null ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-brand-orange" />
          {t("dash.common.loading")}
        </div>
      ) : items.length === 0 ? (
        <p className="border border-border bg-white p-6 text-[13px] text-muted-foreground">{t("dash.portal.noAddresses")}</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((address) => (
            <AddressCard
              key={address.id}
              address={address}
              labels={labels}
              onEdit={() => setEditing(address)}
              onDelete={() => remove(address.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}