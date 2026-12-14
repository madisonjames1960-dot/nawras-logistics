import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Plane, Ship, FileCheck } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Image } from "@/components/ui/image";
import { capabilities, images } from "@/lib/content";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_site/international")({
  head: () => ({
    meta: [
      { title: "International shipping — Nilebridge Logistics" },
      { name: "description", content: "Air and sea freight from Egypt with export documentation and customs clearance coordination." },
    ],
  }),
  component: InternationalPage,
});

function InternationalPage() {
  const { t } = useI18n();

  const modes = [
    { icon: Plane, title: t("intlPage.airTitle"), text: t("intlPage.airText") },
    { icon: Ship, title: t("intlPage.seaTitle"), text: t("intlPage.seaText") },
    { icon: FileCheck, title: t("intlPage.customsTitle"), text: t("intlPage.customsText") },
  ];

  return (
    <>
      <PageHero
        eyebrow={t("intlPage.eyebrow")}
        title={t("intlPage.title")}
        intro={t("intlPage.intro")}
        image={images.cargoPlane}
      />

      <section className="bg-background py-14 lg:py-20">
        <div className="shell grid gap-px bg-border lg:grid-cols-3">
          {modes.map(({ icon: Icon, title, text }) => (
            <div key={title} className="bg-background p-7 lg:p-8">
              <Icon className="h-6 w-6 text-brand-orange" />
              <h2 className="mt-5 text-xl font-bold text-brand-navy">{title}</h2>
              <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-brand-navy py-14 text-brand-cream lg:py-20">
        <div className="shell grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h2 className="display text-3xl text-brand-cream sm:text-4xl">{t("intl.panelTitle")}</h2>
            <p className="mt-5 text-[14px] leading-relaxed text-brand-cream/60">{t("intl.panelText")}</p>
            <p className="mt-6 text-[11px] uppercase leading-relaxed tracking-[0.12em] text-brand-cream/35">
              {t("intlPage.docNote")}
            </p>
          </div>
          <div className="lg:col-span-7">
            <ul className="grid gap-px bg-brand-cream/10 sm:grid-cols-2">
              {capabilities.map((key, index) => (
                <li key={key} className="bg-brand-navy p-5">
                  <span className="font-mono text-[10px] text-brand-orange">{String(index + 1).padStart(2, "0")}</span>
                  <p className="mt-3 text-[13px] font-semibold text-brand-cream/90">{t(`intl.${key}`)}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-background py-14 lg:py-20">
        <div className="shell grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <Image
              src={images.groundOps}
              alt="Cargo handling at an airport"
              className="aspect-[16/11] w-full object-cover"
            />
          </div>
          <div className="lg:col-span-6">
            <h2 className="display text-3xl text-brand-navy sm:text-4xl">{t("intlPage.processTitle")}</h2>
            <ol className="mt-8 space-y-4">
              {["step1", "step2", "step3", "step4", "step5", "step6"].map((step, index) => (
                <li key={step} className="flex gap-4 border-b border-border pb-4 last:border-0">
                  <span className="font-mono text-[11px] text-brand-orange">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <p className="text-[14px] font-semibold text-brand-navy">{t(`process.${step}.title`)}</p>
                    <p className="mt-0.5 text-[12.5px] text-muted-foreground">{t(`process.${step}.desc`)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-brand-cream py-14 lg:py-20">
        <div className="shell flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="display text-3xl text-brand-navy sm:text-4xl">{t("intlPage.ctaTitle")}</h2>
            <p className="mt-3 max-w-xl text-[13.5px] text-muted-foreground">{t("intlPage.ctaText")}</p>
          </div>
          <Link
            to="/contact"
            className="inline-flex shrink-0 items-center gap-2 bg-brand-navy px-6 py-3.5 text-[13px] font-semibold text-brand-cream transition-colors hover:bg-brand-navy2"
          >
            {t("intlPage.cta")}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      </section>
    </>
  );
}