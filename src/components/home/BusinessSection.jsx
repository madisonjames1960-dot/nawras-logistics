import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { Image } from "@/components/ui/image";
import { businessPoints, images } from "@/lib/content";
import { useI18n } from "@/lib/i18n";

export function BusinessSection() {
  const { t } = useI18n();

  return (
    <section className="bg-background py-20 lg:py-28">
      <div className="shell">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <p className="eyebrow">{t("business.eyebrow")}</p>
            <h2 className="display mt-6 text-4xl text-brand-navy sm:text-5xl">{t("business.title")}</h2>
            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-muted-foreground">{t("business.intro")}</p>

            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {businessPoints.map((key) => (
                <li key={key} className="flex items-start gap-2.5 text-[13.5px] text-brand-navy/80">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" />
                  {t(`business.${key}`)}
                </li>
              ))}
            </ul>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link
                to="/contact"
                className="group inline-flex items-center gap-2 bg-brand-orange px-6 py-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-brand-orange2"
              >
                {t("business.cta")}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
              </Link>
              <Link
                to="/services"
                className="inline-flex items-center gap-2 border border-border px-6 py-3.5 text-[13px] font-semibold text-brand-navy transition-colors hover:border-brand-navy"
              >
                {t("business.secondary")}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-1">
              <Image
                src={images.warehouse}
                alt="Warehouse interior with a forklift"
                className="col-span-2 h-[240px] w-full object-cover sm:h-[300px]"
              />
              <Image
                src={images.pallets}
                alt="Pallets stacked in a distribution centre"
                className="h-[160px] w-full object-cover sm:h-[200px]"
              />
              <Image
                src={images.truckRoad}
                alt="Delivery truck on the road"
                className="h-[160px] w-full object-cover sm:h-[200px]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}