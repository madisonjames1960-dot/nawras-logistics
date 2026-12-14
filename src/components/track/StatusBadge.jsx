import { cn } from "@/lib/utils";
import { statusLabel, statusTone } from "@/lib/statuses";
import { useI18n } from "@/lib/i18n";

const TONES = {
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  danger: "border-red-200 bg-red-50 text-red-700",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  progress: "border-sky-200 bg-sky-50 text-sky-800",
  neutral: "border-slate-200 bg-slate-100 text-slate-600",
};

const DOTS = {
  success: "bg-emerald-500",
  danger: "bg-red-500",
  warning: "bg-amber-500",
  progress: "bg-sky-500",
  neutral: "bg-slate-400",
};

export function StatusBadge({ status, className }) {
  const { lang } = useI18n();
  const tone = statusTone(status);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold",
        TONES[tone],
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", DOTS[tone])} />
      {statusLabel(status, lang)}
    </span>
  );
}