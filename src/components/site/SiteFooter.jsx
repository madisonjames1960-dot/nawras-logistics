import { Link } from "@tanstack/react-router";
import { Clock, Facebook, Instagram, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import { Brand } from "@/components/Brand";
import { LanguageToggle } from "@/components/site/LanguageToggle";
import { navItems, services } from "@/lib/content";
import { useI18n } from "@/lib/i18n";
import { useSiteSettings } from "@/lib/useSiteSettings";

export function SiteFooter() {
  const { t, tr } = useI18n();
  const settings = useSiteSettings();
  const year = new Date().getFullYear();

  const socials = [
    { key: "linkedin", Icon: Linkedin, href: settings.social?.linkedin },
    { key: "facebook", Icon: Facebook, href: settings.social?.facebook },
    { key: "instagram", Icon: Instagram, href: settings.social?.instagram },
  ];

  return (
    <footer className="bg-brand-navy text-brand-cream">
      <div className="shell py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Brand tone="cream" />
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-brand-cream/60">{t("footer.about")}</p>
            <div className="mt-8 flex items-center gap-2">
              {socials.map(({ key, Icon, href }) => (
                <a
                  key={key}
                  href={href || "/contact"}
                  target={href ? "_blank" : undefined}
                  rel={href ? "noreferrer" : undefined}
                  aria-label={key}
                  className="inline-flex h-9 w-9 items-center justify-center border border-brand-cream/20 text-brand-cream/70 transition-colors hover:border-brand-orange hover:text-brand-orange"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-cream/40">
              {t("footer.company")}
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              {navItems.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-brand-cream/75 transition-colors hover:text-brand-orange">
                    {t(item.key)}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/track" className="text-brand-cream/75 transition-colors hover:text-brand-orange">
                  {t("footer.track")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-cream/40">
              {t("footer.servicesTitle")}
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              {services.map((service) => (
                <li key={service.id}>
                  <Link to={service.to} className="text-brand-cream/75 transition-colors hover:text-brand-orange">
                    {t(`${service.key}.title`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-cream/40">
              {t("footer.contact")}
            </h3>
            <ul className="mt-5 space-y-4 text-sm text-brand-cream/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" />
                <span>{tr(settings.address)}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" />
                <a href={`tel:${settings.support_phone.replace(/\s/g, "")}`} dir="ltr">
                  {settings.support_phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" />
                <a href={`mailto:${settings.support_email}`} dir="ltr">
                  {settings.support_email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" />
                <span>{tr(settings.hours)}</span>
              </li>
            </ul>
            <div className="mt-6">
              <LanguageToggle onDark />
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-brand-cream/10">
        <div className="shell flex flex-col gap-2 py-6 text-[11px] text-brand-cream/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {settings.company_name}. {t("footer.rights")}
          </p>
          <p>{t("footer.note")}</p>
        </div>
      </div>
    </footer>
  );
}