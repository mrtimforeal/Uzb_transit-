import type { Metadata, Viewport } from "next";
import { Inter, Inter_Tight } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { StickyContact } from "@/components/StickyContact";
import { ConsentBanner, TrackingScripts } from "@/components/Consent";
import { JsonLd } from "@/components/ui";
import { href, isLocale, localeMeta, locales, servicePageKeys } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { organizationJsonLd } from "@/lib/seo";
import { site } from "@/config/site";

const inter = Inter({ subsets: ["latin", "latin-ext", "cyrillic"], variable: "--font-inter", display: "swap" });
const interTight = Inter_Tight({ subsets: ["latin", "latin-ext", "cyrillic"], variable: "--font-inter-tight", weight: ["600", "700", "800"], display: "swap" });

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    metadataBase: new URL(site.url),
    title: { default: dict.home.meta.title, template: `%s` },
    description: dict.home.meta.description,
    applicationName: site.brandName,
    formatDetection: { telephone: false },
    robots: { index: true, follow: true },
    verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
      ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
      : undefined,
  };
}

export const viewport: Viewport = {
  themeColor: "#0a1a33",
  width: "device-width",
  initialScale: 1,
};

export default async function LocaleLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const c = dict.common;

  return (
    <html lang={localeMeta[lang].htmlLang} className={`${inter.variable} ${interTight.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only z-50 bg-accent px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
          {c.skipToContent}
        </a>
        <Header locale={lang} common={c} services={dict.services} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer locale={lang} dict={dict} />
        <StickyContact
          locale={lang}
          labels={{
            quote: c.cta.quoteShort,
            whatsappShort: c.cta.whatsappShort,
            callShort: c.cta.callShort,
            floating: c.whatsappFloatingLabel,
            message: c.whatsappMessage,
          }}
        />
        <ConsentBanner labels={c.consent} privacyHref={href(lang, "privacy")} />
        <TrackingScripts />
        <JsonLd data={organizationJsonLd(lang, servicePageKeys.map((k) => dict.services[k].name))} />
      </body>
    </html>
  );
}
