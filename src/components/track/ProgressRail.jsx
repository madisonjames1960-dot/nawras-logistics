import { TOTAL_STEPS, statusStep } from "@/lib/statuses";
import { useI18n } from "@/lib/i18n";

export function ProgressRail({ status }) {
  const { t } = useI18n();
  const step = statusStep(status);
  const percent = Math.round((Math.min(step, TOTAL_STEPS) / TOTAL_STEPS) * 100);
  const labels = [t("track.progress.created"), t("track.progress.transit"), t("track.progress.delivery"), t("track.progress.done")];

  return (
    <div>
      <div className="relative h-1 w-full bg-brand-navy/10">
        <div className="absolute inset-y-0 start-0 bg-brand-orange transition-all" style={{ width: `${percent}%` }} />
      </div>
      <div className="mt-2 flex justify-between text-[10.5px] uppercase tracking-[0.1em] text-muted-foreground">
        {labels.map((label, index) => (
          <span key={label} className={index === 0 || index === 3 ? "" : "hidden sm:inline"}>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}