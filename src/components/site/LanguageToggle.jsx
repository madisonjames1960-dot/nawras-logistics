import { LANGS, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LanguageToggle({ onDark = false, className }) {
  const { lang, setLang } = useI18n();

  return (
    <div
      className={cn(
        "inline-flex items-center border p-0.5 text-[11px] font-semibold",
        onDark ? "border-brand-cream/25" : "border-border",
        className,
      )}
      role="group"
      aria-label="Language"
    >
      {LANGS.map((item) => (
        <button
          key={item.code}
          type="button"
          onClick={() => setLang(item.code)}
          aria-pressed={lang === item.code}
          className={cn(
            "px-2.5 py-1 transition-colors",
            lang === item.code
              ? "bg-brand-orange text-white"
              : onDark
                ? "text-brand-cream/70 hover:text-brand-cream"
                : "text-muted-foreground hover:text-brand-navy",
          )}
        >
          {item.short}
        </button>
      ))}
    </div>
  );
}