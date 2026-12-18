import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { hasEmail, hasPhone, site } from "@/config/site";
import { href, servicePageKeys, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/pt";
import { ContactLink } from "./ContactLink";
import { CookiePreferencesButton } from "./Consent";
import { Logo, WhatsAppIcon } from "./icons";

export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const c = dict.common;
  const year = new Date().getFullYear();
  return (
    <footer className="bg-navy-950 pb-20 text-navy-200 md:pb-0">
      {/* CTA strip */}
      <div className="border-b border-white/10">
        <div className="container-x flex flex-col gap-6 py-10 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-xl font-display text-2xl font-bold text-white sm:text-[1.7rem]">{dict.home.formSection.title}</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <ContactLink kind="quote" locale={locale} source="footer" className="btn-primary">
              {c.cta.quote}
            </ContactLink>
            <ContactLink kind="whatsapp" locale={locale} source="footer" message={c.whatsappMessage} className="btn-whatsapp">
              <WhatsAppIcon /> {c.cta.whatsapp}
            </ContactLink>
            <ContactLink kind="phone" locale={locale} source="footer" className="btn-outline-light">
              <Phone className="size-5" aria-hidden /> {c.cta.call}
            </ContactLink>
          </div>
        </div>
      </div>

      <div className="container-x grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo light className="h-16 w-auto" />
          <p className="mt-5 max-w-sm text-sm leading-relaxed">{c.footer.tagline}</p>
        </div>

        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-white uppercase">{c.footer.servicesTitle}</p>
          <ul className="mt-5 grid gap-3 text-sm">
            {servicePageKeys.map((k) => (
              <li key={k}>
                <Link href={href(locale, k)} className="hover:text-white">
                  {dict.services[k].name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-white uppercase">{c.footer.companyTitle}</p>
          <ul className="mt-5 grid gap-3 text-sm">
            <li><Link href={href(locale, "about")} className="hover:text-white">{c.nav.about}</Link></li>
            <li><Link href={href(locale, "contact")} className="hover:text-white">{c.nav.contact}</Link></li>
            <li><Link href={href(locale, "quote")} className="hover:text-white">{c.nav.quote}</Link></li>
            <li><Link href={href(locale, "privacy")} className="hover:text-white">{c.footer.privacy}</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-white uppercase">{c.footer.contactTitle}</p>
          <ul className="mt-5 grid gap-4 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
              <address className="not-italic">
                {site.address.street}
                <br />
                {site.address.postalCode} {site.address.city}, {site.address.country}
              </address>
            </li>
            {hasPhone && (
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                <ContactLink kind="phone" locale={locale} source="footer_details" className="hover:text-white">
                  {site.contact.phoneDisplay}
                </ContactLink>
              </li>
            )}
            {hasEmail && (
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                <a href={`mailto:${site.contact.email}`} className="break-all hover:text-white">
                  {site.contact.email}
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-3 py-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.legalName}. {c.footer.rights}
          </p>
          <div className="flex gap-5">
            <Link href={href(locale, "privacy")} className="hover:text-white">
              {c.footer.privacy}
            </Link>
            <CookiePreferencesButton label={c.footer.cookies} />
          </div>
        </div>
      </div>
    </footer>
  );
}
