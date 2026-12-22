"use client";

import { FileText, Phone } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { ContactLink } from "./ContactLink";

type Labels = { quote: string; callShort: string };

/** Fixed bottom bar with Call / Quote on phones. */
export function StickyContact({ locale, labels }: { locale: Locale; labels: Labels }) {
  return (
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
  );
}
