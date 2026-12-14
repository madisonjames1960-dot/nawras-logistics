import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { capabilities, images } from "@/lib/content";
import { useI18n } from "@/lib/i18n";

export function InternationalSection() {
  const { t } = useI18n();

  return (
    <section className="relative bg-brand-navy text-brand-cream">
      <div className="shell pt-20 lg:pt-28">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <p className="eyebrow">{t("intl.eyebrow")}</p>
            <h2 className="display mt-6 text-4xl text-brand-cream sm:text-5xl">{t("intl.title")}</h2>
          </div>
          <div className="lg:col-span-5 lg:pt-14">
            <p className="text-[15px] leading-relaxed text-brand-cream/65">{t("intl.intro")}</p>
            <Link
              to="/international"
              className="mt-6 inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-orange transition-colors hover:text-brand-orange2"
            >
              {t("nav.international")}
              <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
            </Link>
          </div>
        </div>
      </div>

      <div className="relative mt-14">
        <div className="grid gap-1 md:grid-cols-3">
          <Image
            src={images.groundOps}
            alt="Ground crew beside a wide-body aircraft at an airport"
            className="h-[220px] w-full object-cover md:h-[340px]"
          />
          <Image
            src={images.containers}
            alt="Freight containers in a shipping yard"
            className="h-[220px] w-full object-cover md:h-[340px]"
          />
          <Image
            src={images.cargoPlane}
            alt="Aircraft on the apron at an international airport"
            className="h-[220px] w-full object-cover md:h-[340px]"
          />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-brand-navy to-transparent" />
      </div>

      <div className="shell pb-20 lg:pb-28">
        <div className="relative -mt-6 grid gap-10 border border-brand-cream/10 bg-brand-navy2/60 p-8 backdrop-blur lg:grid-cols-12 lg:p-10">
          <div className="lg:col-span-4">
            <h3 className="text-lg font-bold text-brand-cream">{t("intl.panelTitle")}</h3>
            <p className="mt-3 text-[13px] leading-relaxed text-brand-cream/60">{t("intl.panelText")}</p>
            <p className="mt-6 text-[11px] uppercase tracking-[0.12em] text-brand-cream/35">{t("intl.note")}</p>
          </div>
          <ul className="grid gap-px bg-brand-cream/10 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3">
            {capabilities.map((key, index) => (
              <li key={key} className="bg-brand-navy2/80 p-5">
                <span className="font-mono text-[10px] text-brand-orange">{String(index + 1).padStart(2, "0")}</span>
                <p className="mt-3 text-[13px] font-semibold leading-snug text-brand-cream/90">{t(`intl.${key}`)}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}