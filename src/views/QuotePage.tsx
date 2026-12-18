import { Phone } from "lucide-react";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/pt";
import { breadcrumbJsonLd } from "@/lib/seo";
import { Breadcrumbs, JsonLd } from "@/components/ui";
import { QuoteSection } from "@/components/sections";
import { ContactLink } from "@/components/ContactLink";
import { WhatsAppIcon } from "@/components/icons";

export function QuotePage({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const q = dict.quote;
  const c = dict.common;
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: c.breadcrumbHome, path: href(locale, "home") },
          { name: q.h1, path: href(locale, "quote") },
        ])}
      />
      <div className="bg-navy-900 text-white">
        <div className="container-x flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <Breadcrumbs items={[{ label: c.breadcrumbHome, href: href(locale, "home") }, { label: q.h1 }]} />
          <div className="flex gap-3">
            <ContactLink kind="whatsapp" locale={locale} source="quote_top" message={c.whatsappMessage} className="btn-whatsapp !min-h-10 !px-4 !text-xs">
              <WhatsAppIcon className="size-4" /> {c.cta.whatsappShort}
            </ContactLink>
            <ContactLink kind="phone" locale={locale} source="quote_top" className="btn-outline-light !min-h-10 !px-4 !text-xs">
              <Phone className="size-4" aria-hidden /> {c.cta.callShort}
            </ContactLink>
          </div>
        </div>
      </div>
      <QuoteSection locale={locale} dict={dict} eyebrow={q.eyebrow} title={q.h1} lead={q.lead} serviceFromQuery headingAs="h1" />
    </>
  );
}
