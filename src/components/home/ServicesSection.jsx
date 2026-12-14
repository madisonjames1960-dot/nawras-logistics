import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { images, services } from "@/lib/content";
import { useI18n } from "@/lib/i18n";

export function ServicesSection() {
  const { t } = useI18n();

  return (
    <section className="border-b border-border bg-brand-cream py-20 lg:py-28">
      <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="eyebrow">{t("services.eyebrow")}</p>
          <h2 className="display mt-6 text-4xl text-brand-navy sm:text-5xl">{t("services.title")}</h2>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-muted-foreground">{t("services.intro")}</p>
          <div className="mt-10 hidden lg:block">
            <Image
              src={images.loadingDock}
              alt="Shipping containers at a warehouse loading dock"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <ul className="border-t border-border">
            {services.map((service, index) => (
              <li key={service.id} className="border-b border-border">
                <Link to={service.to} className="group grid grid-cols-[auto_1fr_auto] items-start gap-4 py-7 sm:gap-8">
                  <span className="mt-1.5 font-mono text-[11px] text-muted-foreground">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-xl font-bold text-brand-navy transition-colors group-hover:text-brand-orange sm:text-2xl">
                      {t(`${service.key}.title`)}
                    </h3>
                    <p className="mt-2 max-w-lg text-[13.5px] leading-relaxed text-muted-foreground">
                      {t(`${service.key}.desc`)}
                    </p>
                  </div>
                  <span className="mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center border border-border text-brand-navy transition-colors group-hover:border-brand-orange group-hover:bg-brand-orange group-hover:text-white">
                    <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            to="/services"
            className="mt-8 inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-navy transition-colors hover:text-brand-orange"
          >
            {t("services.cta")}
            <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
          </Link>
        </div>
      </div>
    </section>
  );
}