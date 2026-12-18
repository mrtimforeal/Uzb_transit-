import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/pt";
import { Breadcrumbs } from "@/components/ui";
import { site } from "@/config/site";

/** Update this date whenever the policy text changes. */
const UPDATED = "2026-12-16";

export function PrivacyPage({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const p = dict.privacy;
  const c = dict.common;
  const updated = new Intl.DateTimeFormat(locale === "pt" ? "pt-PT" : locale, { dateStyle: "long" }).format(new Date(UPDATED));
  return (
    <>
      <section className="bg-navy-900 text-white">
        <div className="container-x py-14 sm:py-16">
          <Breadcrumbs items={[{ label: c.breadcrumbHome, href: href(locale, "home") }, { label: p.h1 }]} />
          <h1 className="mt-8 text-3xl font-extrabold sm:text-5xl">{p.h1}</h1>
          <p className="mt-4 text-navy-200">
            {p.updated}: {updated}
          </p>
        </div>
      </section>
      <section className="py-16 sm:py-20">
        <div className="container-x max-w-3xl">
          {p.sections.map((s) => (
            <div key={s.title} className="border-b border-line py-8 first:pt-0">
              <h2 className="text-xl font-bold">{s.title}</h2>
              <p className="mt-3 leading-relaxed text-muted">{s.text}</p>
            </div>
          ))}
          <p className="mt-8 text-sm text-muted">
            {site.legalName} · {site.address.street}, {site.address.postalCode} {site.address.city}
            {site.contact.email ? ` · ${site.contact.email}` : ""}
          </p>
        </div>
      </section>
    </>
  );
}
