"use client";

import { FileText, Phone } from "lucide-react";
import { hasWhatsApp } from "@/config/site";
import type { Locale } from "@/i18n/config";
import { ContactLink } from "./ContactLink";
import { WhatsAppIcon } from "./icons";

type Labels = { quote: string; whatsappShort: string; callShort: string; floating: string; message: string };

const isDev = process.env.NODE_ENV !== "production";

/**
 * Floating round WhatsApp button on every page and screen size: one tap
 * opens a WhatsApp chat with the company. On phones it sits above a fixed
 * bottom bar with Call / Quote.
 */
export function StickyContact({ locale, labels }: { locale: Locale; labels: Labels }) {
  const showFloating = hasWhatsApp || isDev;
  return (
    <>
      {showFloating && (
        <ContactLink
          kind="whatsapp"
          locale={locale}
          source="floating"
          message={labels.message}
          ariaLabel={labels.floating}
          className="group fixed right-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-30 flex items-center md:right-6 md:bottom-6"
        >
          {/* tooltip label (desktop) */}
          <span className="pointer-events-none mr-3 hidden translate-x-2 rounded-sm bg-navy-900 px-3 py-2 text-sm font-semibold whitespace-nowrap text-white opacity-0 shadow-lg transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 md:block">
            {labels.floating}
          </span>
          <span className="relative flex size-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-lg shadow-navy-900/30 transition-transform duration-200 group-hover:scale-105 group-hover:bg-whatsapp-600 md:size-16">
            <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-whatsapp opacity-25 [animation-duration:2.4s]" />
            <WhatsAppIcon className="relative size-7 md:size-8" />
          </span>
        </ContactLink>
      )}

      <nav
        aria-label="Contacto rápido"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-12px_rgba(10,26,51,0.25)] md:hidden"
      >
        <ContactLink kind="phone" locale={locale} source="mobile_bar" className="flex h-16 items-center justify-center gap-2.5 text-sm font-semibold text-ink">
          <Phone className="size-5" aria-hidden />
          {labels.callShort}
        </ContactLink>
        <ContactLink kind="quote" locale={locale} source="mobile_bar" className="flex h-16 items-center justify-center gap-2.5 bg-accent text-sm font-semibold text-white uppercase">
          <FileText className="size-5" aria-hidden />
          {labels.quote}
        </ContactLink>
      </nav>
    </>
  );
}
