import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BadgeCheck, Clock, MapPin, ShieldCheck, Users } from "lucide-react";
import { isLocale, href } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/config/site";
import { ContactLink } from "@/components/ContactLink";
import { WhatsAppIcon } from "@/components/icons";
import { CheckList, Section, SectionHeading, SiteImage } from "@/components/ui";
import { WorkGallery } from "@/components/WorkGallery";
import { galleries, work } from "@/config/images";
import { FeatureList, QuoteSection, ServiceGrid } from "@/components/sections";
import { BusinessHours, ContactDetails } from "@/components/ContactDetails";
import { MapEmbed } from "@/components/MapEmbed";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return pageMetadata(lang, "home", getDictionary(lang).home.meta);
}

const trustIcons = [Clock, ShieldCheck, Users, BadgeCheck];

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const { home: h, common: c } = dict;

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "72px 72px",
            maskImage: "linear-gradient(to right, black, transparent 70%)",
          }}
        />
        <div className="container-x relative grid gap-12 pt-12 pb-16 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:pt-20 lg:pb-24">
          <div className="animate-rise">
            <p className="eyebrow">{h.hero.eyebrow}</p>
            <h1 className="mt-5 text-[2.45rem] leading-[1.04] font-extrabold sm:text-[3.4rem] lg:text-[3.9rem]">{h.hero.title}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-navy-200 sm:text-xl">{h.hero.subtitle}</p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <ContactLink kind="quote" locale={lang} source="hero" className="btn-primary sm:!min-h-14 sm:!px-8">
                {h.hero.primary}
                <ArrowRight className="size-5" aria-hidden />
              </ContactLink>
              <ContactLink kind="whatsapp" locale={lang} source="hero" message={c.whatsappMessage} className="btn-whatsapp sm:!min-h-14 sm:!px-8">
                <WhatsAppIcon /> {h.hero.secondary}
              </ContactLink>
            </div>
            <ul className="mt-12 grid gap-x-8 gap-y-4 border-t border-white/10 pt-8 sm:grid-cols-2">
              {c.trust.map((t, i) => {
                const Icon = trustIcons[i];
                return (
                  <li key={t} className="flex items-center gap-3 text-[0.95rem] text-white">
                    <Icon className="size-5 shrink-0 text-accent" aria-hidden />
                    {t}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="relative animate-rise [animation-delay:120ms]">
            <div className="relative aspect-[4/3] overflow-hidden lg:aspect-[4/4.4]">
              <SiteImage name="hero" alt={h.hero.imageAlt} priority sizes="(min-width: 1024px) 45vw, 100vw" />
            </div>
            <div className="absolute -bottom-6 left-0 flex items-center gap-4 bg-white px-5 py-4 text-ink shadow-xl shadow-navy-950/30 sm:left-6">
              <MapPin className="size-6 text-accent" aria-hidden />
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">{site.address.city}</p>
                <p className="font-semibold">{site.address.street}</p>
              </div>
            </div>
            <span aria-hidden className="absolute top-0 right-0 h-24 w-1.5 bg-accent" />
          </div>
        </div>
      </section>

      {/* INTRO + HIGHLIGHTS */}
      <Section>
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div>
            <SectionHeading eyebrow={h.intro.eyebrow} title={h.intro.title} />
            <div className="prose-body mt-6 text-lg">
              {h.intro.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <Link href={href(lang, "about")} className="link-arrow mt-8">
              {h.intro.cta} <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <FeatureList items={h.highlights} columns={2} />
        </div>
      </Section>

      {/* SERVICES */}
      <Section tone="mist">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading eyebrow={h.servicesSection.eyebrow} title={h.servicesSection.title} lead={h.servicesSection.lead} />
          <ContactLink kind="quote" locale={lang} source="services_section" className="btn-primary shrink-0">
            {c.cta.quote}
          </ContactLink>
        </div>
        <div className="mt-12">
          <ServiceGrid locale={lang} dict={dict} />
        </div>
      </Section>

      {/* WHY US */}
      <Section tone="navy">
        <div className="grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <div>
            <SectionHeading eyebrow={h.why.eyebrow} title={h.why.title} lead={h.why.lead} light />
            <div className="relative mt-10 aspect-[16/10] overflow-hidden">
              <SiteImage name="why" alt={work.sofaWrapping.alt[lang]} />
            </div>
          </div>
          <ul className="grid content-center gap-px bg-white/10 sm:grid-cols-2">
            {h.why.items.map((it, i) => (
              <li key={it.title} className="bg-navy-900 p-7 sm:p-8">
                <span className="font-display text-sm font-bold text-accent tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-xl font-bold text-white">{it.title}</h3>
                <p className="mt-3 leading-relaxed text-navy-200">{it.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* PROCESS */}
      <Section>
        <SectionHeading eyebrow={h.process.eyebrow} title={h.process.title} />
        <div className="mt-14">
          <FeatureList items={h.process.steps} columns={4} numbered />
        </div>
        <div className="mt-24 border-t border-line pt-16">
          <SectionHeading eyebrow={c.gallery.eyebrow} title={c.gallery.title} lead={c.gallery.lead} />
          <div className="mt-10">
            <WorkGallery locale={lang} labels={c.gallery} photos={galleries.home} />
          </div>
        </div>
      </Section>

      {/* B2B */}
      <section className="bg-mist">
        <div className="container-x grid lg:grid-cols-2">
          <div className="relative -mx-5 aspect-[16/10] sm:-mx-8 lg:mx-0 lg:aspect-auto">
            <SiteImage name="b2b" alt={work.wardrobeAssembled.alt[lang]} />
          </div>
          <div className="py-16 lg:py-24 lg:pl-16">
            <SectionHeading eyebrow={h.b2b.eyebrow} title={h.b2b.title} lead={h.b2b.text} />
            <div className="mt-8">
              <CheckList items={dict.servicePages.deliveries.audience} />
            </div>
            <Link href={href(lang, "deliveries")} className="btn-primary mt-10">
              {h.b2b.cta} <ArrowRight className="size-5" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {/* AREAS */}
      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <SectionHeading eyebrow={h.areas.eyebrow} title={h.areas.title} lead={h.areas.lead} />
          <div>
            <ul className="grid grid-cols-2 border-t border-l border-line sm:grid-cols-3">
              {h.areas.list.map((a, i) => (
                <li key={a} className={`flex items-center gap-2.5 border-r border-b border-line px-4 py-4 font-medium ${i === 0 ? "bg-navy-900 text-white" : ""}`}>
                  <MapPin className={`size-4 shrink-0 ${i === 0 ? "text-accent" : "text-navy-400"}`} aria-hidden />
                  {a}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted">{h.areas.note}</p>
          </div>
        </div>
      </Section>

      {/* FORM */}
      <QuoteSection locale={lang} dict={dict} id="orcamento" eyebrow={h.formSection.eyebrow} title={h.formSection.title} lead={h.formSection.lead} />

      {/* CONTACT */}
      <Section id="contactos">
        <SectionHeading eyebrow={h.contactSection.eyebrow} title={h.contactSection.title} lead={h.contactSection.lead} />
        <div className="mt-12 grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-1">
            <ContactDetails locale={lang} common={c} />
            <BusinessHours common={c} />
          </div>
          <MapEmbed labels={{ load: dict.contact.mapLoad, notice: dict.contact.mapNotice, frameTitle: dict.contact.mapFrameTitle }} />
        </div>
      </Section>
    </>
  );
}
