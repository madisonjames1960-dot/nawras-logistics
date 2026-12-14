import { Image } from "@/components/ui/image";
import { TrackingForm } from "@/components/TrackingForm";
import { images } from "@/lib/content";
import { useI18n } from "@/lib/i18n";

export function Hero() {
  const { t } = useI18n();

  return (
    <section className="relative isolate overflow-hidden bg-brand-navy">
      <Image
        src={images.hero}
        alt="Cargo aircraft being prepared at an international airport"
        className="absolute inset-0 h-full w-full object-cover object-center"
        loading="eager"
      />
      <div className="absolute inset-0 bg-brand-navy/65" />
      <div className="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/50 to-brand-navy/20" />

      <div className="shell relative flex min-h-[620px] flex-col justify-end pb-16 pt-28 lg:min-h-[calc(100vh-108px)] lg:pb-20 lg:pt-32">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 border border-brand-cream/25 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-cream/85">
            <span className="h-1.5 w-1.5 bg-brand-orange" />
            {t("hero.badge")}
          </p>
          <h1 className="display mt-7 text-[2.6rem] text-brand-cream sm:text-6xl lg:text-[4.4rem]">
            {t("hero.title")}
          </h1>
          <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-brand-cream/75 sm:text-base">{t("hero.sub")}</p>

          <div className="mt-9 max-w-xl">
            <TrackingForm tone="dark" />
            <p className="mt-3 text-[11px] text-brand-cream/50">{t("hero.hint")}</p>
          </div>
        </div>

        <div className="mt-14 grid gap-px border-t border-brand-cream/15 pt-6 sm:grid-cols-3 sm:gap-8">
          {[t("hero.fact1"), t("hero.fact2"), t("hero.fact3")].map((fact) => (
            <p key={fact} className="text-[12px] font-medium uppercase tracking-[0.14em] text-brand-cream/60">
              {fact}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}