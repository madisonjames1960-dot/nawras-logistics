import { formatDateTime } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { statusLabel, statusTone } from "@/lib/statuses";
import { cn } from "@/lib/utils";

const DOT = {
  success: "bg-emerald-500 ring-emerald-100",
  danger: "bg-red-500 ring-red-100",
  warning: "bg-amber-500 ring-amber-100",
  progress: "bg-sky-500 ring-sky-100",
  neutral: "bg-slate-400 ring-slate-100",
};

export function TrackingTimeline({ events = [], showInternalNotes = false }) {
  const { t, lang } = useI18n();

  if (!events.length) {
    return <p className="text-sm text-muted-foreground">{t("track.noEvents")}</p>;
  }

  const ordered = [...events].sort(
    (a, b) => new Date(b.occurred_at ?? 0).getTime() - new Date(a.occurred_at ?? 0).getTime(),
  );

  return (
    <ol className="relative">
      {ordered.map((event, index) => {
        const tone = statusTone(event.status);
        return (
          <li key={event.id ?? `${event.status}-${index}`} className="relative flex gap-4 pb-8 last:pb-0">
            {index < ordered.length - 1 && (
              <span className="absolute bottom-0 left-[7px] top-4 w-px bg-border rtl:left-auto rtl:right-[7px]" aria-hidden="true" />
            )}
            <span
              className={cn(
                "relative z-10 mt-1 h-3.5 w-3.5 shrink-0 rounded-full ring-4",
                DOT[tone],
                index === 0 ? "" : "opacity-70",
              )}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p className={cn("text-[14px] font-semibold", index === 0 ? "text-brand-navy" : "text-brand-navy/80")}>
                  {statusLabel(event.status, lang)}
                </p>
                <p className="font-mono text-[11px] text-muted-foreground">{formatDateTime(event.occurred_at, lang)}</p>
              </div>
              {event.location_name ? (
                <p className="mt-1 text-[12.5px] text-muted-foreground">{event.location_name}</p>
              ) : null}
              {event.description ? (
                <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground/90">{event.description}</p>
              ) : null}
              {showInternalNotes && event.internal_note ? (
                <p className="mt-2 border-s-2 border-amber-300 bg-amber-50 px-2.5 py-1.5 text-[11.5px] text-amber-900">
                  <span className="font-semibold uppercase tracking-wide">Internal:</span> {event.internal_note}
                </p>
              ) : null}
              {showInternalNotes && event.recorded_by_name ? (
                <p className="mt-1 text-[10.5px] uppercase tracking-[0.1em] text-muted-foreground/70">
                  {event.recorded_by_name}
                  {event.recorded_by_email ? ` · ${event.recorded_by_email}` : ""}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}