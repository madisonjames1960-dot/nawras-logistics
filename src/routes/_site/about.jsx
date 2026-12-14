import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Image } from "@/components/ui/image";
import { images } from "@/lib/content";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_site/about")({
  head: () => ({
    meta: [
      { title: "About — Nilebridge Logistics" },
      { name: "description", content: "An Egyptian logistics company combining domestic delivery across Egypt with international freight forwarding." },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { t } = useI18n();
  const values = ["value1", "value2", "value3", "value4"];

  return (
    <>
      <PageHero eyebrow={t("about.eyebrow")} title={t("about.title")} intro={t("about.intro")} image={images.terminal} />

      <section className="bg-background py-16 lg:py-24">
        <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h2 className="display text-3xl text-brand-navy sm:text-4xl">{t("about.missionTitle")}</h2>
          </div>
          <div className="lg:col-span-7">
            <p className="text-[15px] leading-relaxed text-muted-foreground">{t("about.missionText")}</p>
            <div className="mt-8 grid grid-cols-2 gap-1">
              <Image src={images.warehouse} alt="Distribution centre interior" className="h-[180px] w-full object-cover sm:h-[220px]" />
              <Image src={images.groundOps} alt="Ground operations at an airport" className="h-[180px] w-full object-cover sm:h-[220px]" />
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-brand-cream py-16 lg:py-24">
        <div className="shell">
          <h2 className="display text-3xl text-brand-navy sm:text-4xl">{t("about.valuesTitle")}</h2>
          <div className="mt-12 grid gap-px bg-border sm:grid-cols-2">
            {values.map((key, index) => (
              <div key={key} className="bg-brand-cream p-7">
                <span className="font-mono text-[11px] text-brand-orange">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="mt-4 text-lg font-bold text-brand-navy">{t(`about.${key}.title`)}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">{t(`about.${key}.desc`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-background py-16 lg:py-24">
        <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h2 className="display text-3xl text-brand-navy sm:text-4xl">{t("about.networkTitle")}</h2>
            <p className="mt-5 text-[14.5px] leading-relaxed text-muted-foreground">{t("about.networkText")}</p>
            <Link
              to="/domestic"
              className="mt-7 inline-flex items-center gap-2 border border-border px-5 py-3 text-[12.5px] font-semibold text-brand-navy transition-colors hover:border-brand-navy"
            >
              {t("nav.domestic")}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
          <div className="lg:col-span-7">
            <Image
              src={images.containers}
              alt="Freight containers in a shipping yard"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="bg-brand-navy py-16 text-brand-cream lg:py-20">
        <div className="shell flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="display text-3xl text-brand-cream sm:text-4xl">{t("about.ctaTitle")}</h2>
            <p className="mt-3 max-w-xl text-[14px] text-brand-cream/60">{t("about.ctaText")}</p>
          </div>
          <Link
            to="/contact"
            className="inline-flex shrink-0 items-center gap-2 bg-brand-orange px-6 py-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-brand-orange2"
          >
            {t("about.cta")}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      </section>
    </>
  );
}