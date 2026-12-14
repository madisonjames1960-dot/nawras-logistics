import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Image } from "@/components/ui/image";
import { images, services } from "@/lib/content";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_site/services")({
  head: () => ({
    meta: [
      { title: "Services — Nilebridge Logistics" },
      { name: "description", content: "Domestic delivery, international shipping, express delivery, business logistics and warehousing." },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  const { t } = useI18n();

  return (
    <>
      <PageHero
        eyebrow={t("servicesPage.eyebrow")}
        title={t("servicesPage.title")}
        intro={t("servicesPage.intro")}
        image={images.loadingDock}
      />

      <section className="bg-background">
        {services.map((service, index) => {
          const bullets = t(`servicesPage.bullets.${service.id}`);
          const list = Array.isArray(bullets) ? bullets : [];
          const reversed = index % 2 === 1;
          return (
            <div key={service.id} className={index > 0 ? "border-t border-border" : ""}>
              <div className="shell grid items-center gap-10 py-14 lg:grid-cols-12 lg:gap-16 lg:py-20">
                <div className={`lg:col-span-6 ${reversed ? "lg:order-2" : ""}`}>
                  <Image
                    src={service.image}
                    alt={t(`${service.key}.title`)}
                    className="aspect-[16/11] w-full object-cover"
                  />
                </div>
                <div className={`lg:col-span-6 ${reversed ? "lg:order-1" : ""}`}>
                  <span className="font-mono text-[11px] text-brand-orange">{String(index + 1).padStart(2, "0")}</span>
                  <h2 className="display mt-3 text-3xl text-brand-navy sm:text-4xl">{t(`${service.key}.title`)}</h2>
                  <p className="mt-4 max-w-lg text-[14.5px] leading-relaxed text-muted-foreground">
                    {t(`${service.key}.desc`)}
                  </p>
                  <p className="mt-7 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    {t("servicesPage.included")}
                  </p>
                  <ul className="mt-3 space-y-2">
                    {list.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-[13.5px] text-brand-navy/80">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/contact"
                    className="mt-7 inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-brand-navy transition-colors hover:text-brand-orange"
                  >
                    {t("servicesPage.cta")}
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </section>
    </>
  );
}