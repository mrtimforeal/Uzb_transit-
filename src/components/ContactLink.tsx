"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { hasPhone, hasWhatsApp, site, whatsappLink } from "@/config/site";
import { href, type Locale } from "@/i18n/config";
import { track } from "@/lib/analytics";

type Props = {
  kind: "whatsapp" | "phone" | "quote";
  locale: Locale;
  /** Where on the page the link is (sent with the tracking event). */
  source: string;
  message?: string;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
};

const isDev = process.env.NODE_ENV !== "production";

/**
 * Phone / WhatsApp / quote CTA with click tracking.
 * When a phone or WhatsApp number is not configured yet, the link falls back
 * to the contact page (no invented numbers). In development it is outlined
 * so the missing configuration is obvious.
 */
export function ContactLink({ kind, locale, source, message, className, children, ariaLabel }: Props) {
  if (kind === "quote") {
    return (
      <Link
        href={href(locale, "quote")}
        className={className}
        aria-label={ariaLabel}
        onClick={() => track("quote_cta_click", { source, locale })}
      >
        {children}
      </Link>
    );
  }

  const configured = kind === "whatsapp" ? hasWhatsApp : hasPhone;
  if (!configured) {
    return (
      <Link
        href={href(locale, "contact")}
        className={`${className ?? ""} ${isDev ? "outline-2 outline-dashed outline-amber-400" : ""}`}
        aria-label={ariaLabel}
        title={isDev ? `Configure ${kind === "whatsapp" ? "NEXT_PUBLIC_WHATSAPP" : "NEXT_PUBLIC_PHONE"} in .env.local` : undefined}
        data-unconfigured={kind}
      >
        {children}
      </Link>
    );
  }

  const target = kind === "whatsapp" ? whatsappLink(message) : site.contact.phoneHref;
  return (
    <a
      href={target}
      className={className}
      aria-label={ariaLabel}
      {...(kind === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      onClick={() => track(kind === "whatsapp" ? "whatsapp_click" : "phone_click", { source, locale })}
    >
      {children}
    </a>
  );
}
