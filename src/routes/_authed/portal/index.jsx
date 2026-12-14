import { useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Bell, Loader2, Package } from "lucide-react";
import { StatusBadge } from "@/components/track/StatusBadge";
import { base44 } from "@/api/base44Client";
import { customerOverview } from "@/lib/server-fns";
import { formatDate, formatDateTime } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/portal/")({
  head: () => ({ meta: [{ title: "My shipments — Nilebridge" }] }),
  component: PortalHome,
});

function PortalHome() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  const load = () =>
    customerOverview()
      .then((result) => setData(result))
      .catch(() => setFailed(true));

  useEffect(() => {
    load();
  }, []);

  const markAllRead = async () => {
    if (!user?.email) return;
    await base44.entities.Notification.updateMany(
      { user_email: user.email.toLowerCase(), is_read: false },
      { $set: { is_read: true } },
    );
    load();
  };

  if (failed) {
    return <p className="border border-red-200 bg-red-50 p-6 text-sm text-red-700">{t("dash.common.error")}</p>;
  }

  if (!data) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-brand-orange" />
        {t("dash.common.loading")}
      </div>
    );
  }

  const stats = [
    { label: t("dash.stats.total"), value: data.stats.total },
    { label: t("dash.portal.active"), value: data.stats.active },
    { label: t("dash.stats.delivered"), value: data.stats.delivered },
  ];

  const unread = data.notifications.filter((item) => !item.is_read).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-orange">
            {t("dash.portal.greeting")}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-brand-navy">
            {data.user.full_name || data.user.email}
          </h1>
          <p className="mt-2 max-w-xl text-[13.5px] text-muted-foreground">{t("dash.portal.intro")}</p>
        </div>
        <Link
          to="/track"
          className="inline-flex items-center gap-2 self-start border border-border bg-white px-4 py-2.5 text-[12px] font-semibold text-brand-navy transition-colors hover:border-brand-navy"
        >
          <Package className="h-4 w-4 text-brand-orange" />
          {t("dash.portal.trackAnother")}
        </Link>
      </div>

      <div className="grid gap-px bg-border sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-5">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{stat.label}</p>
            <p className="mt-2 text-2xl font-extrabold text-brand-navy">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {t("dash.portal.title")}
          </h2>
          {data.shipments.length === 0 ? (
            <div className="mt-4 border border-border bg-white p-8">
              <p className="font-semibold text-brand-navy">{t("dash.portal.noShipments")}</p>
              <p className="mt-1 text-[13px] text-muted-foreground">{t("dash.portal.noShipmentsText")}</p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-border border border-border bg-white">
              {data.shipments.map((shipment) => (
                <li key={shipment.id}>
                  <Link
                    to="/portal/shipments/$id"
                    params={{ id: shipment.id }}
                    className="flex flex-col gap-3 p-5 transition-colors hover:bg-brand-cream/60 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[13px] font-semibold text-brand-navy" dir="ltr">
                        {shipment.tracking_number}
                      </p>
                      <p className="mt-1 truncate text-[12.5px] text-muted-foreground">
                        {[shipment.origin_city, shipment.origin_country].filter(Boolean).join(", ")} →{" "}
                        {[shipment.destination_city, shipment.destination_country].filter(Boolean).join(", ")}
                      </p>
                      <p className="mt-1 text-[11px] text-muted-foreground/80">
                        {t("dash.portal.lastUpdate")}: {formatDateTime(shipment.last_update_at, lang)}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 sm:flex-col sm:items-end">
                      <StatusBadge status={shipment.status} />
                      <p className="text-[11px] text-muted-foreground">
                        {t("dash.portal.eta")}: {formatDate(shipment.estimated_delivery, lang)}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              {t("dash.portal.notifications")}
              {unread ? <span className="ms-2 bg-brand-orange px-1.5 py-0.5 text-[10px] text-white">{unread}</span> : null}
            </h2>
            {unread ? (
              <button
                type="button"
                onClick={markAllRead}
                className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-brand-orange"
              >
                {t("dash.portal.markAllRead")}
              </button>
            ) : null}
          </div>
          <div className="mt-4 border border-border bg-white">
            {data.notifications.length === 0 ? (
              <p className="p-6 text-[12.5px] text-muted-foreground">{t("dash.portal.noNotifications")}</p>
            ) : (
              <ul className="divide-y divide-border">
                {data.notifications.map((notification) => (
                  <li key={notification.id} className="p-4">
                    <div className="flex items-start gap-2">
                      <Bell className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${notification.is_read ? "text-muted-foreground/50" : "text-brand-orange"}`} />
                      <div className="min-w-0">
                        <p className={`text-[12.5px] ${notification.is_read ? "text-brand-navy/70" : "font-semibold text-brand-navy"}`}>
                          {notification.title}
                        </p>
                        <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">{notification.body}</p>
                        <p className="mt-1 font-mono text-[10px] text-muted-foreground/70">
                          {formatDateTime(notification.created_date, lang)}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}