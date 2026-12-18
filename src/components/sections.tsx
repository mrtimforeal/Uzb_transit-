import Link from "next/link";
import { ArrowRight, Phone, Plus } from "lucide-react";
import type { ImageKey } from "@/config/images";
import { href, servicePageKeys, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/pt";
import type { ServiceValue } from "@/lib/enquiry";
import { ContactLink } from "./ContactLink";
import { EnquiryForm } from "./EnquiryForm";
import { WhatsAppIcon, serviceIcons } from "./icons";
import { Breadcrumbs, SectionHeading, SiteImage } from "./ui";

/** Navy hero used on inner pages, with breadcrumbs and conversion CTAs. */
export function PageHero({
  locale,
  common,
  eyebrow,
  title,
  lead,
  image,
  imageAlt,
  crumbs,
  primaryLabel,
  primaryHref,
  source,
}: {
  locale: Locale;
  common: Dictionary["common"];
  eyebrow: string;
  title: string;
  lead: string;
  image?: ImageKey;
  imageAlt?: string;
  crumbs: { label: string; href?: string }[];
  primaryLabel?: string;
  primaryHref?: string;
  source: string;
}) {
  return (
    <section className="relative overflow-hidden bg-navy-900 text-white">
      <div className={`container-x grid gap-10 py-12 sm:py-16 ${image ? "lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16 lg:py-20" : "lg:py-20"}`}>
        <div className="animate-rise">
          <Breadcrumbs items={crumbs} />
          <p className="eyebrow mt-8">{eyebrow}</p>
          <h1 className="mt-4 text-[2.3rem] leading-[1.05] font-extrabold sm:text-5xl lg:text-[3.4rem]">{title}</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-navy-200">{lead}</p>
          {primaryLabel && (
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {primaryHref ? (
                <a href={primaryHref} className="btn-primary">
                  {primaryLabel}
                </a>
              ) : (
                <ContactLink kind="quote" locale={locale} source={source} className="btn-primary">
                  {primaryLabel}
                </ContactLink>
              )}
              <ContactLink kind="whatsapp" locale={locale} source={source} message={common.whatsappMessage} className="btn-whatsapp">
                <WhatsAppIcon /> {common.cta.whatsapp}
              </ContactLink>
              <ContactLink kind="phone" locale={locale} source={source} className="btn-outline-light">
                <Phone className="size-5" aria-hidden /> {common.cta.call}
              </ContactLink>
            </div>
          )}
        </div>
        {image && (
          <div className="relative aspect-[4/3] overflow-hidden lg:aspect-[5/4]">
            <SiteImage name={image} alt={imageAlt ?? ""} priority />
            <span aria-hidden className="absolute bottom-0 left-0 h-1.5 w-24 bg-accent" />
          </div>
        )}
      </div>
    </section>
  );
}

export function ServiceGrid({ locale, dict, exclude }: { locale: Locale; dict: Dictionary; exclude?: string }) {
  const keys = servicePageKeys.filter((k) => k !== exclude);
  const imageFor: Record<(typeof servicePageKeys)[number], ImageKey> = {
    residential: "residential",
    office: "office",
    deliveries: "deliveries",
    waste: "waste",
  };
  return (
    <ul className={`grid gap-px border border-line bg-line sm:grid-cols-2 ${keys.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
      {keys.map((k) => {
        const Icon = serviceIcons[k];
        return (
          <li key={k} className="bg-white">
            <Link href={href(locale, k)} className="group flex h-full flex-col">
              <div className="relative aspect-[3/2] overflow-hidden">
                <SiteImage name={imageFor[k]} alt={dict.servicePages[k].imageAlt} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="transition-transform duration-500 group-hover:scale-[1.03]" />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <Icon className="size-6 text-accent" aria-hidden />
                <h3 className="mt-4 text-xl font-bold group-hover:text-accent">{dict.services[k].name}</h3>
                <p className="mt-2 flex-1 text-[0.95rem] leading-relaxed text-muted">{dict.services[k].short}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-ink">
                  {dict.common.cta.learnMore}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function FeatureList({ items, columns = 3, numbered = false }: { items: { title: string; text: string }[]; columns?: 2 | 3 | 4; numbered?: boolean }) {
  const cols = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" }[columns];
  return (
    <ul className={`grid gap-x-10 gap-y-10 ${cols}`}>
      {items.map((it, i) => (
        <li key={it.title} className="border-t-2 border-ink pt-5">
          {numbered && <span className="font-display text-sm font-bold text-accent tabular-nums">{String(i + 1).padStart(2, "0")}</span>}
          <h3 className={`text-lg font-bold ${numbered ? "mt-2" : ""}`}>{it.title}</h3>
          <p className="mt-2 leading-relaxed text-muted">{it.text}</p>
        </li>
      ))}
    </ul>
  );
}

export function Faq({ title, items }: { title: string; items: { q: string; a: string }[] }) {
  return (
    <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
      <h2 className="text-[2rem] leading-tight font-bold sm:text-[2.5rem]">{title}</h2>
      <div className="divide-y divide-line border-y border-line">
        {items.map((f) => (
          <details key={f.q} className="group py-1">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[1.08rem] font-semibold [&::-webkit-details-marker]:hidden">
              {f.q}
              <Plus className="size-5 shrink-0 text-accent transition-transform group-open:rotate-45" aria-hidden />
            </summary>
            <p className="pb-6 leading-relaxed text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

export function CtaBand({ locale, common, title, text, label, anchor, source }: { locale: Locale; common: Dictionary["common"]; title: string; text: string; label: string; anchor?: string; source: string }) {
  return (
    <section className="bg-accent text-white">
      <div className="container-x flex flex-col gap-8 py-14 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <h2 className="text-3xl leading-tight font-bold sm:text-[2.2rem]">{title}</h2>
          <p className="mt-3 text-lg text-white/85">{text}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          {anchor ? (
            <a href={`#${anchor}`} className="btn bg-navy-900 text-white uppercase hover:bg-navy-950">
              {label}
            </a>
          ) : (
            <ContactLink kind="quote" locale={locale} source={source} className="btn bg-navy-900 text-white uppercase hover:bg-navy-950">
              {label}
            </ContactLink>
          )}
          <ContactLink kind="whatsapp" locale={locale} source={source} message={common.whatsappMessage} className="btn border border-white/60 text-white hover:bg-white/10">
            <WhatsAppIcon /> {common.cta.whatsappShort}
          </ContactLink>
        </div>
      </div>
    </section>
  );
}

/** Form section with a short "what happens next" aside. */
export function QuoteSection({
  locale,
  dict,
  id,
  eyebrow,
  title,
  lead,
  defaultService,
  serviceFromQuery,
  headingAs = "h2",
}: {
  locale: Locale;
  dict: Dictionary;
  id?: string;
  eyebrow?: string;
  title: string;
  lead?: string;
  defaultService?: ServiceValue;
  serviceFromQuery?: boolean;
  headingAs?: "h1" | "h2";
}) {
  return (
    <section id={id} className="bg-mist py-20 sm:py-24">
      <div className="container-x grid gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
        <div>
          <SectionHeading eyebrow={eyebrow} title={title} lead={lead} as={headingAs} />
          <div className="mt-10 hidden lg:block">
            <p className="font-display text-lg font-bold">{dict.quote.asideTitle}</p>
            <ol className="mt-5 grid gap-5">
              {dict.quote.asideSteps.map((s, i) => (
                <li key={s} className="flex gap-4">
                  <span className="flex size-8 shrink-0 items-center justify-center bg-navy-900 text-sm font-bold text-white">{i + 1}</span>
                  <span className="pt-1 leading-relaxed text-muted">{s}</span>
                </li>
              ))}
            </ol>
            <div className="mt-10 border-t border-line pt-6">
              <p className="text-sm text-muted">{dict.quote.asideWhatsapp}</p>
              <ContactLink kind="whatsapp" locale={locale} source="quote_aside" message={dict.common.whatsappMessage} className="btn-whatsapp mt-3">
                <WhatsAppIcon /> {dict.common.cta.whatsapp}
              </ContactLink>
            </div>
          </div>
        </div>
        <EnquiryForm
          locale={locale}
          dict={dict.form}
          defaultService={defaultService}
          serviceFromQuery={serviceFromQuery}
          privacyHref={href(locale, "privacy")}
          whatsappCta={dict.common.cta.whatsapp}
        />
      </div>
    </section>
  );
}
