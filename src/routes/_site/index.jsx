import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/home/Hero";
import { ServicesSection } from "@/components/home/ServicesSection";
import { ProcessSection } from "@/components/home/ProcessSection";
import { InternationalSection } from "@/components/home/InternationalSection";
import { DomesticSection } from "@/components/home/DomesticSection";
import { BusinessSection } from "@/components/home/BusinessSection";

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [
      { title: "Nilebridge Logistics — Domestic & International Shipping from Egypt" },
      {
        name: "description",
        content:
          "Domestic delivery across Egypt and international freight by air and sea. Track a shipment, book a collection or open a business account.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <>
      <Hero />
      <ServicesSection />
      <ProcessSection />
      <InternationalSection />
      <DomesticSection />
      <BusinessSection />
    </>
  );
}