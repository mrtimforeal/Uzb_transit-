import { Info } from "lucide-react";
import { href, type Locale, type ServiceKey } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/pt";
import { breadcrumbJsonLd, faqJsonLd, serviceJsonLd } from "@/lib/seo";
import { CheckList, JsonLd, Section, SectionHeading, SiteImage } from "@/components/ui";
import { CtaBand, Faq, FeatureList, PageHero, QuoteSection, ServiceGrid } from "@/components/sections";
import { ServiceTracker } from "@/components/ServiceTracker";
import { ContactLink } from "@/components/ContactLink";
import { WorkGallery } from "@/components/WorkGallery";
import { galleries } from "@/config/images";

const FORM_ID = "orcamento";

export function ServicePage({ locale, dict, service }: { locale: Locale; dict: Dictionary; service: ServiceKey }) {
  const p = dict.servicePages[service];
  const c = dict.common;
  const info = dict.services[service];
  const crumbs = [
    { label: c.breadcrumbHome, href: href(locale, "home") },
    { label: c.nav.services },
    { label: dict.services[service].name },
  ];

  return (
    <>
      <ServiceTracker service={service} locale={locale} />
      <JsonLd data={serviceJsonLd(locale, service, p.h1, p.meta.description)} />
      <JsonLd data={faqJsonLd(p.faq)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: c.breadcrumbHome, path: href(locale, "home") },
          { name: dict.services[service].name, path: href(locale, service) },
        ])}
      />

      <PageHero
        locale={locale}
        common={c}
        eyebrow={p.eyebrow}
        title={p.h1}
        lead={p.lead}
        price={"price" in info ? info.price : undefined}
        image={service}
        imageAlt={p.imageAlt}
        crumbs={crumbs}
        primaryLabel={p.cta}
        primaryHref={`#${FORM_ID}`}
        source={`service_${service}_hero`}
      />

      {"audience" in p && (
        <section className="border-b border-line bg-white">
          <div className="container-x flex flex-col gap-4 py-8 lg:flex-row lg:items-center lg:gap-10">
            <p className="shrink-0 text-xs font-semibold tracking-[0.16em] text-muted uppercase">{p.audienceTitle}</p>
            <ul className="flex flex-wrap gap-2">
              {p.audience.map((a) => (
                <li key={a} className="border border-line px-3.5 py-2 text-sm font-medium">
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {"pricing" in p && (
        <Section tone="mist">
          <SectionHeading title={p.pricing.title} />
          <ul className="mt-10 grid gap-px border border-line bg-line lg:grid-cols-3">
            {p.pricing.plans.map((plan) => (
              <li key={plan.name} className="bg-white p-7">
                <h3 className="text-lg font-bold">{plan.name}</h3>
                <p className="mt-3 font-display text-4xl font-extrabold text-accent">{plan.price}</p>
                <p className="mt-1 text-sm font-semibold text-muted">{p.pricing.vatShort}</p>
                <p className="mt-4 font-medium">{plan.includes}</p>
                <p className="mt-1 text-muted">{plan.minimum}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 border-l-4 border-accent bg-white px-5 py-4 text-lg">
            {p.pricing.outsideLabel}: <strong>{p.pricing.outsidePrice}</strong>
          </p>
          <p className="mt-4 font-semibold">{p.pricing.vatNote}</p>
        </Section>
      )}

      <Section>
        <SectionHeading title={p.servicesTitle} />
        <div className="mt-12">
          <FeatureList items={p.services} />
        </div>
        <div className="mt-16">
          <p className="mb-5 text-xs font-semibold tracking-[0.16em] text-muted uppercase">{c.gallery.stripTitle}</p>
          <WorkGallery locale={locale} labels={c.gallery} photos={galleries[service]} variant="strip" />
        </div>
      </Section>

      {"partnership" in p && (
        <Section tone="navy">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-20">
            <div>
              <SectionHeading title={p.partnership.title} lead={p.partnership.text} light />
              <div className="mt-8">
                <CheckList items={p.partnership.points} light />
              </div>
              <a href={`#${FORM_ID}`} className="btn-primary mt-10">
                {p.cta}
              </a>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden">
              <SiteImage name="office" alt={dict.servicePages.office.imageAlt} />
            </div>
          </div>
        </Section>
      )}

      {"notice" in p && (
        <section className="bg-white">
          <div className="container-x pb-4">
            <div className="flex gap-5 border-l-4 border-accent bg-accent-50 p-6 sm:p-8">
              <Info className="mt-1 size-6 shrink-0 text-accent" aria-hidden />
              <div>
                <h2 className="text-xl font-bold">{p.notice.title}</h2>
                <p className="mt-2 max-w-3xl leading-relaxed text-ink/80">{p.notice.text}</p>
              </div>
            </div>
          </div>
        </section>
      )}

      <Section tone="mist">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading title={p.benefitsTitle} />
          <ContactLink kind="whatsapp" locale={locale} source={`service_${service}_benefits`} message={c.whatsappMessage} className="btn-whatsapp shrink-0">
            {c.cta.whatsapp}
          </ContactLink>
        </div>
        <div className="mt-12">
          <FeatureList items={p.benefits} />
        </div>
      </Section>

      <QuoteSection
        locale={locale}
        dict={dict}
        id={FORM_ID}
        eyebrow={dict.home.formSection.eyebrow}
        title={p.cta}
        lead={dict.home.formSection.lead}
        defaultService={service}
      />

      <Section>
        <Faq title={p.faqTitle} items={p.faq} />
      </Section>

      <CtaBand locale={locale} common={c} title={p.closing.title} text={p.closing.text} label={p.cta} anchor={FORM_ID} source={`service_${service}_band`} />

      <Section>
        <SectionHeading title={dict.home.servicesSection.title} />
        <div className="mt-10">
          <ServiceGrid locale={locale} dict={dict} exclude={service} />
        </div>
      </Section>
    </>
  );
}
