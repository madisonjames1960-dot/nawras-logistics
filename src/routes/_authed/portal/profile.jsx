import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Loader2 } from "lucide-react";
import { updateMyProfile } from "@/lib/portal-fns";
import { TwoStepCard } from "@/components/auth/TwoStepCard";
import { useAuth } from "@/lib/AuthContext";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authed/portal/profile")({
  head: () => ({ meta: [{ title: "Profile — Nilebridge" }] }),
  component: ProfilePage,
});

const inputClass =
  "mt-1.5 w-full border border-border bg-white px-3 py-2.5 text-[13px] text-brand-navy outline-none focus:border-brand-navy disabled:bg-secondary/60";

function ProfilePage() {
  const { t } = useI18n();
  const { user, refresh } = useAuth();
  const [form, setForm] = useState({ full_name: "", phone: "", company: "" });
  const [state, setState] = useState("idle");

  useEffect(() => {
    if (user) setForm({ full_name: user.full_name || "", phone: user.phone || "", company: user.company || "" });
  }, [user]);

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setState("saving");
    try {
      await updateMyProfile({ data: form });
      await refresh();
      setState("saved");
    } catch (error) {
      setState("error");
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-brand-navy">{t("dash.portal.profileTitle")}</h1>
        <p className="mt-1.5 text-[13px] text-muted-foreground">{t("dash.portal.profileIntro")}</p>
      </div>

      <form onSubmit={submit} className="grid gap-4 border border-border bg-white p-6 sm:grid-cols-2">
        <label className="block">
          <span className="field-label">{t("dash.portal.fullName")}</span>
          <input value={form.full_name} onChange={update("full_name")} className={inputClass} maxLength={120} />
        </label>
        <label className="block">
          <span className="field-label">{t("dash.portal.email")}</span>
          <input value={user?.email || ""} disabled className={inputClass} dir="ltr" />
        </label>
        <label className="block">
          <span className="field-label">{t("dash.portal.phone")}</span>
          <input value={form.phone} onChange={update("phone")} className={inputClass} dir="ltr" maxLength={40} />
        </label>
        <label className="block">
          <span className="field-label">{t("dash.portal.company")}</span>
          <input value={form.company} onChange={update("company")} className={inputClass} maxLength={120} />
        </label>
        <div className="flex items-center gap-3 sm:col-span-2">
          <button
            type="submit"
            disabled={state === "saving"}
            className="inline-flex items-center gap-2 bg-brand-orange px-5 py-2.5 text-[12.5px] font-semibold text-white hover:bg-brand-orange2 disabled:opacity-60"
          >
            {state === "saving" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            {t("dash.portal.saveProfile")}
          </button>
          {state === "saved" ? (
            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-emerald-700">
              <Check className="h-4 w-4" />
              {t("dash.common.saved")}
            </span>
          ) : null}
          {state === "error" ? <span className="text-[12px] font-semibold text-red-600">{t("dash.common.error")}</span> : null}
        </div>
      </form>

      <TwoStepCard />
    </div>
  );
}