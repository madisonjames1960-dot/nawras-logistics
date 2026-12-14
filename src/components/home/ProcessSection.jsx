import { processSteps } from "@/lib/content";
import { useI18n } from "@/lib/i18n";

export function ProcessSection() {
  const { t } = useI18n();

  return (
    <section className="bg-background py-20 lg:py-28">
      <div className="shell">
        <div className="max-w-2xl">
          <p className="eyebrow">{t("process.eyebrow")}</p>
          <h2 className="display mt-6 text-4xl text-brand-navy sm:text-5xl">{t("process.title")}</h2>
          <p className="mt-5 text-[15px] leading-relaxed text-muted-foreground">{t("process.intro")}</p>
        </div>

        <div className="relative mt-16 grid gap-y-12 sm:grid-cols-2 lg:grid-cols-6 lg:gap-x-8">
          <div className="absolute inset-x-0 top-[7px] hidden h-px bg-border lg:block" aria-hidden="true" />
          {processSteps.map((step, index) => (
            <div key={step} className="relative">
              <span
                className="relative z-10 block h-3.5 w-3.5 bg-brand-orange ring-4 ring-background"
                aria-hidden="true"
              />
              <p className="mt-6 font-mono text-[11px] tracking-[0.2em] text-muted-foreground">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-2 text-[15px] font-bold leading-snug text-brand-navy">{t(`process.${step}.title`)}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{t(`process.${step}.desc`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}