import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, locales, pageFromSlug, pageKeys, slugs, type ServiceKey } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { pageMetadata } from "@/lib/seo";
import { ServicePage } from "@/views/ServicePage";
import { AboutPage } from "@/views/AboutPage";
import { ContactPage } from "@/views/ContactPage";
import { QuotePage } from "@/views/QuotePage";
import { PrivacyPage } from "@/views/PrivacyPage";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((lang) => pageKeys.filter((k) => k !== "home").map((k) => ({ lang, slug: slugs[lang][k] })));
}

async function resolve(params: PageProps<"/[lang]/[slug]">["params"]) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return null;
  const page = pageFromSlug(lang, slug);
  if (!page) return null;
  return { lang, page, dict: getDictionary(lang) };
}

const serviceKeys: ServiceKey[] = ["residential", "office", "deliveries", "waste"];
const isServiceKey = (k: string): k is ServiceKey => (serviceKeys as string[]).includes(k);

export async function generateMetadata({ params }: PageProps<"/[lang]/[slug]">): Promise<Metadata> {
  const r = await resolve(params);
  if (!r) return {};
  const { lang, page, dict } = r;
  if (isServiceKey(page)) return pageMetadata(lang, page, dict.servicePages[page].meta);
  if (page === "about") return pageMetadata(lang, page, dict.about.meta);
  if (page === "contact") return pageMetadata(lang, page, dict.contact.meta);
  if (page === "quote") return pageMetadata(lang, page, dict.quote.meta);
  if (page === "privacy") return { ...pageMetadata(lang, page, dict.privacy.meta), robots: { index: true, follow: true } };
  return {};
}

export default async function Page({ params }: PageProps<"/[lang]/[slug]">) {
  const r = await resolve(params);
  if (!r) notFound();
  const { lang, page, dict } = r;
  if (isServiceKey(page)) return <ServicePage locale={lang} dict={dict} service={page} />;
  if (page === "about") return <AboutPage locale={lang} dict={dict} />;
  if (page === "contact") return <ContactPage locale={lang} dict={dict} />;
  if (page === "quote") return <QuotePage locale={lang} dict={dict} />;
  if (page === "privacy") return <PrivacyPage locale={lang} dict={dict} />;
  notFound();
}
