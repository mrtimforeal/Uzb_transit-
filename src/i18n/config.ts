export const locales = ["pt", "en", "ru"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "pt";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** BCP-47 tags used for <html lang>, hreflang and Open Graph. */
export const localeMeta: Record<Locale, { htmlLang: string; ogLocale: string; label: string; short: string }> = {
  pt: { htmlLang: "pt-PT", ogLocale: "pt_PT", label: "Português", short: "PT" },
  en: { htmlLang: "en", ogLocale: "en_GB", label: "English", short: "EN" },
  ru: { htmlLang: "ru", ogLocale: "ru_RU", label: "Русский", short: "RU" },
};

/**
 * Every page of the site has a stable key and a localized slug.
 * The home page has an empty slug.
 */
export const pageKeys = [
  "home",
  "residential",
  "office",
  "deliveries",
  "waste",
  "handyman",
  "about",
  "contact",
  "quote",
  "privacy",
] as const;
export type PageKey = (typeof pageKeys)[number];

export const slugs: Record<Locale, Record<PageKey, string>> = {
  pt: {
    home: "",
    residential: "mudancas-residenciais",
    office: "mudancas-escritorios-empresas",
    deliveries: "entregas-lojas-empresas",
    waste: "recolha-entulho",
    handyman: "handyman",
    about: "sobre-nos",
    contact: "contactos",
    quote: "pedir-orcamento",
    privacy: "politica-de-privacidade",
  },
  en: {
    home: "",
    residential: "residential-moving",
    office: "office-commercial-moving",
    deliveries: "retail-business-deliveries",
    waste: "construction-waste-removal",
    handyman: "handyman-services",
    about: "about-us",
    contact: "contact",
    quote: "request-a-quote",
    privacy: "privacy-policy",
  },
  ru: {
    home: "",
    residential: "kvartirnyj-pereezd",
    office: "ofisnyj-pereezd",
    deliveries: "dostavka-dlya-magazinov",
    waste: "vyvoz-stroitelnogo-musora",
    handyman: "master-na-chas",
    about: "o-kompanii",
    contact: "kontakty",
    quote: "zapros-stoimosti",
    privacy: "politika-konfidencialnosti",
  },
};

export const servicePageKeys = ["residential", "office", "deliveries", "waste", "handyman"] as const;
export type ServiceKey = (typeof servicePageKeys)[number];

export function href(locale: Locale, page: PageKey, hash?: string): string {
  const slug = slugs[locale][page];
  const path = slug ? `/${locale}/${slug}` : `/${locale}`;
  return hash ? `${path}#${hash}` : path;
}

export function pageFromSlug(locale: Locale, slug: string): PageKey | undefined {
  const entry = Object.entries(slugs[locale]).find(([, s]) => s === slug && s !== "");
  return entry?.[0] as PageKey | undefined;
}

/** Map the current pathname to the same page in another locale. */
export function switchLocalePath(pathname: string, target: Locale): string {
  const [, maybeLocale, maybeSlug] = pathname.split("/");
  if (!maybeLocale || !isLocale(maybeLocale)) return href(target, "home");
  if (!maybeSlug) return href(target, "home");
  const key = pageFromSlug(maybeLocale, maybeSlug);
  return key ? href(target, key) : href(target, "home");
}
