import type { Metadata } from "next";
import { fullAddress, hasEmail, hasPhone, site } from "@/config/site";
import { images } from "@/config/images";
import brand from "@/config/brand.json";
import { defaultLocale, href, localeMeta, locales, type Locale, type PageKey } from "@/i18n/config";

export function absoluteUrl(path: string): string {
  return `${site.url}${path}`;
}

/** Canonical + hreflang alternates for a page in every locale. */
export function alternatesFor(locale: Locale, page: PageKey): Metadata["alternates"] {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[localeMeta[l].htmlLang] = absoluteUrl(href(l, page));
  languages["x-default"] = absoluteUrl(href(defaultLocale, page));
  return { canonical: absoluteUrl(href(locale, page)), languages };
}

export function pageMetadata(locale: Locale, page: PageKey, meta: { title: string; description: string }): Metadata {
  const url = absoluteUrl(href(locale, page));
  return {
    title: meta.title,
    description: meta.description,
    alternates: alternatesFor(locale, page),
    openGraph: {
      type: "website",
      url,
      siteName: site.brandName,
      title: meta.title,
      description: meta.description,
      locale: localeMeta[locale].ogLocale,
      alternateLocale: locales.filter((l) => l !== locale).map((l) => localeMeta[l].ogLocale),
      // The photos are portrait phone shots, so social previews use the
      // generated 1200×630 brand card from src/app/[lang]/opengraph-image.tsx.
      images: [{ url: absoluteUrl(`/${locale}/opengraph-image`), width: 1200, height: 630, alt: site.legalName }],
    },
    twitter: { card: "summary_large_image", title: meta.title, description: meta.description },
  };
}

/**
 * LocalBusiness (MovingCompany) structured data. Only verifiable facts —
 * no ratings, reviews, licence numbers or invented values.
 */
export function organizationJsonLd(locale: Locale, serviceNames: string[]) {
  const dayMap = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  return {
    "@context": "https://schema.org",
    "@type": "MovingCompany",
    "@id": `${site.url}/#business`,
    name: site.legalName,
    alternateName: site.brandName,
    url: absoluteUrl(href(locale, "home")),
    logo: absoluteUrl(brand.logo),
    image: absoluteUrl(images.hero.src),
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      postalCode: site.address.postalCode,
      addressLocality: site.address.city,
      addressCountry: site.address.countryCode,
    },
    ...(hasPhone ? { telephone: site.contact.phoneDisplay } : {}),
    ...(hasEmail ? { email: site.contact.email } : {}),
    areaServed: [
      { "@type": "City", name: "Lisboa" },
      { "@type": "AdministrativeArea", name: "Área Metropolitana de Lisboa" },
    ],
    hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`,
    openingHoursSpecification: site.hours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days.map((d) => dayMap[d - 1]),
      opens: h.opens,
      closes: h.closes,
    })),
    knowsLanguage: ["pt-PT", "en", "ru"],
    makesOffer: serviceNames.map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })),
  };
}

export function serviceJsonLd(locale: Locale, page: PageKey, name: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    url: absoluteUrl(href(locale, page)),
    provider: { "@id": `${site.url}/#business` },
    areaServed: { "@type": "City", name: "Lisboa" },
  };
}

export function faqJsonLd(faq: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}
