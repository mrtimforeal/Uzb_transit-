import { href, servicePageKeys, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/pt";
import { breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd, Section, SectionHeading, SiteImage } from "@/components/ui";
import { CtaBand, FeatureList, PageHero } from "@/components/sections";
import { serviceIcons } from "@/components/icons";
import Link from "next/link";
import { WorkGallery } from "@/components/WorkGallery";
import { galleries } from "@/config/images";

export function AboutPage({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const a = dict.about;
  const c = dict.common;
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: c.breadcrumbHome, path: href(locale, "home") },
          { name: a.h1, path: href(locale, "about") },
        ])}
      />
      <PageHero
        locale={locale}
        common={c}
        eyebrow={a.eyebrow}
        title={a.h1}
        lead={a.lead}
        crumbs={[{ label: c.breadcrumbHome, href: href(locale, "home") }, { label: c.nav.about }]}
        primaryLabel={c.cta.quote}
        source="about_hero"
      />

      <Section>
        <div className="grid gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <div className="prose-body text-lg">
            {a.paragraphs.map((p, i) => (
              <p key={p} className={i === 0 ? "!text-ink font-display text-[1.45rem] leading-snug font-semibold" : ""}>
                {p}
              </p>
            ))}
          </div>
          <div className="relative aspect-[4/5] overflow-hidden">
            <SiteImage name="about" alt={a.imageAlt} />
            <span aria-hidden className="absolute bottom-0 left-0 h-1.5 w-24 bg-accent" />
          </div>
        </div>
        <div className="mt-16">
          <p className="mb-5 text-xs font-semibold tracking-[0.16em] text-muted uppercase">{c.gallery.stripTitle}</p>
          <WorkGallery locale={locale} labels={c.gallery} photos={galleries.about} variant="strip" />
        </div>
      </Section>

      <Section tone="mist">
        <SectionHeading title={a.activitiesTitle} />
        <ul className="mt-10 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
          {servicePageKeys.map((k) => {
            const Icon = serviceIcons[k];
            return (
              <li key={k} className="bg-white sm:max-lg:last:odd:col-span-2">
                <Link href={href(locale, k)} className="group block h-full p-7">
                  <Icon className="size-7 text-accent" aria-hidden />
                  <h3 className="mt-5 text-lg font-bold group-hover:text-accent">{dict.services[k].name}</h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{dict.services[k].short}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section>
        <SectionHeading title={a.valuesTitle} />
        <div className="mt-12">
          <FeatureList items={a.values} columns={4} numbered />
        </div>
      </Section>

      <CtaBand locale={locale} common={c} title={a.closing.title} text={a.closing.text} label={c.cta.quote} source="about_band" />
    </>
  );
}
