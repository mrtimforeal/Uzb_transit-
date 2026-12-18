import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/pt";
import { breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd, Section } from "@/components/ui";
import { PageHero } from "@/components/sections";
import { BusinessHours, ContactDetails } from "@/components/ContactDetails";
import { MapEmbed } from "@/components/MapEmbed";
import { EnquiryForm } from "@/components/EnquiryForm";

export function ContactPage({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const p = dict.contact;
  const c = dict.common;
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: c.breadcrumbHome, path: href(locale, "home") },
          { name: c.nav.contact, path: href(locale, "contact") },
        ])}
      />
      <PageHero
        locale={locale}
        common={c}
        eyebrow={p.eyebrow}
        title={p.h1}
        lead={p.lead}
        crumbs={[{ label: c.breadcrumbHome, href: href(locale, "home") }, { label: c.nav.contact }]}
        primaryLabel={c.cta.quote}
        source="contact_hero"
      />

      <Section>
        <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <h2 className="text-2xl font-bold">{p.detailsTitle}</h2>
            <div className="mt-8">
              <ContactDetails locale={locale} common={c} />
            </div>
            <div className="mt-12">
              <BusinessHours common={c} />
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold">{p.mapTitle}</h2>
            <div className="mt-8">
              <MapEmbed labels={{ load: p.mapLoad, notice: p.mapNotice, frameTitle: p.mapFrameTitle }} />
            </div>
          </div>
        </div>
      </Section>

      <section id="mensagem" className="bg-mist py-20 sm:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
          <div>
            <h2 className="text-[2rem] leading-tight font-bold sm:text-[2.5rem]">{p.formTitle}</h2>
            <p className="mt-4 text-lg text-muted">{p.formLead}</p>
          </div>
          <EnquiryForm locale={locale} dict={dict.form} kind="contact" privacyHref={href(locale, "privacy")} whatsappCta={c.cta.whatsapp} />
        </div>
      </section>
    </>
  );
}
