import type { MetadataRoute } from "next";
import { defaultLocale, href, localeMeta, locales, pageKeys, type PageKey } from "@/i18n/config";
import { absoluteUrl } from "@/lib/seo";

const priority: Record<PageKey, number> = {
  home: 1,
  residential: 0.9,
  office: 0.9,
  deliveries: 0.9,
  waste: 0.9,
  handyman: 0.9,
  quote: 0.8,
  contact: 0.7,
  about: 0.6,
  privacy: 0.2,
};

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return pageKeys.flatMap((page) =>
    locales.map((locale) => ({
      url: absoluteUrl(href(locale, page)),
      lastModified,
      changeFrequency: page === "privacy" ? ("yearly" as const) : ("monthly" as const),
      priority: locale === defaultLocale ? priority[page] : Math.max(0.1, priority[page] - 0.1),
      alternates: {
        languages: {
          ...Object.fromEntries(locales.map((l) => [localeMeta[l].htmlLang, absoluteUrl(href(l, page))])),
          "x-default": absoluteUrl(href(defaultLocale, page)),
        },
      },
    })),
  );
}
