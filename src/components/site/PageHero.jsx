import { Image } from "@/components/ui/image";

export function PageHero({ eyebrow, title, intro, image, children }) {
  return (
    <section className="relative overflow-hidden bg-brand-navy">
      {image ? (
        <Image src={image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/85 to-brand-navy/55" />
      <div className="shell relative py-16 lg:py-24">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="display mt-5 max-w-3xl text-[2.2rem] text-brand-cream sm:text-5xl">{title}</h1>
        {intro ? <p className="mt-5 max-w-2xl text-[14.5px] leading-relaxed text-brand-cream/65">{intro}</p> : null}
        {children}
      </div>
    </section>
  );
}