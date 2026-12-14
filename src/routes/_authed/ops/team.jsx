import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Copy, Loader2, UserPlus } from "lucide-react";
import { PageHeader } from "@/components/ops/PageHeader";
import { Field, inputClass, selectClass } from "@/components/ops/FormBits";
import { opsInviteEmployee, opsListEmployees, opsSetUserRole } from "@/lib/ops-fns";
import { formatDate } from "@/lib/format";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authed/ops/team")({
  head: () => ({ meta: [{ title: "Team — Nilebridge Operations" }] }),
  component: TeamPage,
});

function TeamPage() {
  const { t, lang } = useI18n();
  const [items, setItems] = useState(null);
  const [invite, setInvite] = useState({ email: "", full_name: "", staff_role: "operations" });
  const [state, setState] = useState("idle");
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [savingId, setSavingId] = useState(null);

  const load = () => opsListEmployees().then((res) => setItems(res.items));

  useEffect(() => {
    load().catch(() => setItems([]));
  }, []);

  const changeRole = async (user, patch) => {
    setSavingId(user.id);
    try {
      await opsSetUserRole({
        data: {
          user_id: user.id,
          role: patch.role ?? user.role,
          staff_role: patch.staff_role ?? user.staff_role ?? "none",
        },
      });
      await load();
    } finally {
      setSavingId(null);
    }
  };

  const sendInvite = async (event) => {
    event.preventDefault();
    setState("saving");
    try {
      const res = await opsInviteEmployee({ data: invite });
      setResult({ ...res, email: invite.email });
      setCopied(false);
      setInvite({ email: "", full_name: "", staff_role: "operations" });
      setState("sent");
      await load();
    } catch {
      setState("error");
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(result.inviteLink);
      setCopied(true);
    } catch {
      window.prompt("", result.inviteLink);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader title={t("dash.team.title")} intro={t("dash.team.intro")} />

      <form onSubmit={sendInvite} className="border border-border bg-white p-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label={t("dash.team.fullName")}>
            <input
              value={invite.full_name}
              maxLength={120}
              onChange={(event) => setInvite((prev) => ({ ...prev, full_name: event.target.value }))}
              className={inputClass}
            />
          </Field>
          <Field label={t("dash.team.email")}>
            <input
              required
              type="email"
              dir="ltr"
              value={invite.email}
              onChange={(event) => setInvite((prev) => ({ ...prev, email: event.target.value }))}
              className={inputClass}
            />
          </Field>
          <Field label={t("dash.team.staffRole")}>
            <select
              value={invite.staff_role}
              onChange={(event) => setInvite((prev) => ({ ...prev, staff_role: event.target.value }))}
              className={selectClass}
            >
              {["operations", "driver", "none"].map((role) => (
                <option key={role} value={role}>
                  {t(`dash.team.roles.${role}`)}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={state === "saving"}
            className="inline-flex items-center gap-2 bg-brand-orange px-4 py-2.5 text-[12px] font-semibold text-white hover:bg-brand-orange2 disabled:opacity-60"
          >
            {state === "saving" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UserPlus className="h-3.5 w-3.5" />}
            {t("dash.team.invite")}
          </button>
          {state === "sent" && result?.existing ? (
            <span className="text-[11.5px] font-semibold text-emerald-700">{t("dash.team.roleUpdated")}</span>
          ) : null}
          {state === "error" ? <span className="text-[11.5px] font-semibold text-red-600">{t("dash.common.error")}</span> : null}
        </div>
        {state === "sent" && result?.inviteLink ? (
          <div className="mt-3 border border-emerald-200 bg-emerald-50 p-3">
            <p className="text-[11.5px] font-semibold text-emerald-800">
              {t("dash.team.linkReady")} {result.email}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <input readOnly value={result.inviteLink} dir="ltr" className={`${inputClass} min-w-0 flex-1 font-mono text-[11px]`} onFocus={(e) => e.target.select()} />
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex items-center gap-1.5 border border-border bg-white px-3 py-2 text-[11.5px] font-semibold text-brand-navy hover:border-brand-navy"
              >
                <Copy className="h-3.5 w-3.5" />
                {copied ? t("dash.shipments.copied") : t("dash.team.copyLink")}
              </button>
            </div>
          </div>
        ) : null}
        <p className="mt-2 text-[11px] text-muted-foreground">{t("dash.team.inviteNote")}</p>
      </form>

      <div className="overflow-x-auto border border-border bg-white">
        <table className="w-full min-w-[760px]">
          <thead>
            <tr className="border-b border-border bg-brand-cream/50 text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.team.email")}</th>
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.team.role")}</th>
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.team.staffRole")}</th>
              <th className="px-4 py-2.5 text-start font-semibold">{t("dash.shipments.created")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(items ?? []).map((user) => (
              <tr key={user.id} className="text-[12.5px]">
                <td className="px-4 py-3">
                  <p className="font-semibold text-brand-navy">{user.full_name || "—"}</p>
                  <p className="text-[11px] text-muted-foreground" dir="ltr">
                    {user.email}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={user.role}
                    onChange={(event) => changeRole(user, { role: event.target.value })}
                    disabled={savingId === user.id}
                    className="h-8 border border-border bg-white px-1.5 text-[11.5px]"
                  >
                    <option value="admin">{t("dash.team.roles.admin")}</option>
                    <option value="user">{t("dash.team.roles.none")}</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={user.staff_role || "none"}
                    onChange={(event) => changeRole(user, { staff_role: event.target.value })}
                    disabled={savingId === user.id || user.role === "admin"}
                    className="h-8 border border-border bg-white px-1.5 text-[11.5px]"
                  >
                    {["none", "operations", "driver"].map((role) => (
                      <option key={role} value={role}>
                        {t(`dash.team.roles.${role}`)}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{formatDate(user.created_date, lang)}</td>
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
          <p className="px-4 py-8 text-[12.5px] text-muted-foreground">{t("dash.team.none")}</p>
        ) : null}
      </div>
    </div>
  );
}