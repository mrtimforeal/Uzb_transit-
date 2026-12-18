"use client";

/**
 * Consent-aware event tracking. Events are only forwarded to GA4 / Google Ads
 * / Meta when those scripts have been loaded, which happens only after the
 * visitor accepts cookies AND an ID is configured (see TrackingScripts).
 * Events always go to window.dataLayer so GTM can pick them up once loaded.
 */
import { tracking } from "@/config/tracking";

export type ConsentState = "granted" | "denied" | "unset";
export const CONSENT_KEY = "uzb-consent-v1";
export const CONSENT_EVENT = "uzb:consent";

type Gtag = (...args: unknown[]) => void;
type Fbq = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
    fbq?: Fbq;
  }
}

export function readConsent(): ConsentState {
  if (typeof window === "undefined") return "unset";
  const v = window.localStorage.getItem(CONSENT_KEY);
  return v === "granted" || v === "denied" ? v : "unset";
}

export function writeConsent(state: Exclude<ConsentState, "unset">) {
  window.localStorage.setItem(CONSENT_KEY, state);
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: state }));
}

export function clearConsent() {
  window.localStorage.removeItem(CONSENT_KEY);
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: "unset" }));
}

export type TrackEvent =
  | "generate_lead" // form submitted successfully
  | "quote_cta_click"
  | "whatsapp_click"
  | "phone_click"
  | "service_page_view"
  | "service_page_engaged"; // scrolled past 50 % of a service page

const META_EVENT: Partial<Record<TrackEvent, string>> = {
  generate_lead: "Lead",
  whatsapp_click: "Contact",
  phone_click: "Contact",
  service_page_view: "ViewContent",
};

const ADS_LABEL: Partial<Record<TrackEvent, string>> = {
  generate_lead: tracking.googleAdsLeadLabel,
  whatsapp_click: tracking.googleAdsWhatsappLabel,
  phone_click: tracking.googleAdsPhoneLabel,
};

export function track(event: TrackEvent, params: Record<string, string | number | undefined> = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ event, ...params });

  if (readConsent() !== "granted") return;

  if (window.gtag && (tracking.ga4Id || tracking.googleAdsId)) {
    window.gtag("event", event, params);
    const label = ADS_LABEL[event];
    if (tracking.googleAdsId && label) {
      window.gtag("event", "conversion", { send_to: `${tracking.googleAdsId}/${label}` });
    }
  }
  const metaEvent = META_EVENT[event];
  if (window.fbq && tracking.metaPixelId && metaEvent) {
    window.fbq("track", metaEvent, params);
  }
}
