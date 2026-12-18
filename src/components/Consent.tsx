"use client";

import Link from "next/link";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { anyTrackingConfigured, tracking } from "@/config/tracking";
import { CONSENT_EVENT, clearConsent, readConsent, writeConsent, type ConsentState } from "@/lib/analytics";

function subscribe(cb: () => void) {
  window.addEventListener(CONSENT_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(CONSENT_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

function useConsent(): ConsentState | null {
  // null during SSR / first paint, so nothing renders server-side.
  return useSyncExternalStore(subscribe, readConsent, () => null);
}

type BannerLabels = { title: string; text: string; accept: string; reject: string; more: string };

/**
 * Cookie banner. Only shown when at least one tracking ID is configured —
 * without trackers the site sets no non-essential cookies, so no banner.
 */
export function ConsentBanner({ labels, privacyHref }: { labels: BannerLabels; privacyHref: string }) {
  const consent = useConsent();
  if (!anyTrackingConfigured || consent !== "unset") return null;
  return (
    <div role="dialog" aria-live="polite" aria-label={labels.title} className="fixed inset-x-0 bottom-16 z-50 p-3 md:bottom-0 md:p-6">
      <div className="mx-auto max-w-3xl border border-line bg-white p-5 shadow-2xl shadow-navy-900/20 md:flex md:items-end md:gap-6 md:p-6">
        <div className="flex-1">
          <p className="font-display text-base font-bold">{labels.title}</p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            {labels.text}{" "}
            <Link href={privacyHref} className="font-medium text-ink underline underline-offset-2">
              {labels.more}
            </Link>
          </p>
        </div>
        <div className="mt-4 flex shrink-0 flex-col gap-2 sm:flex-row md:mt-0">
          <button type="button" className="btn-outline !min-h-11 !text-sm" onClick={() => writeConsent("denied")}>
            {labels.reject}
          </button>
          <button type="button" className="btn-primary !min-h-11 !text-sm" onClick={() => writeConsent("granted")}>
            {labels.accept}
          </button>
        </div>
      </div>
    </div>
  );
}

export function CookiePreferencesButton({ label }: { label: string }) {
  return (
    <button type="button" className="hover:text-white" onClick={() => clearConsent()}>
      {label}
    </button>
  );
}

/**
 * Loads GTM, GA4/Google Ads (gtag.js) and Meta Pixel — only when an ID is
 * configured and the visitor has granted consent. Google Consent Mode v2
 * signals are set accordingly.
 */
export function TrackingScripts() {
  const consent = useConsent();
  const pathname = usePathname();
  const firstPath = useRef(pathname);
  const loaded = consent === "granted";

  // Meta Pixel only fires PageView on full loads; send it on client navigations too.
  useEffect(() => {
    if (pathname !== firstPath.current && window.fbq) window.fbq("track", "PageView");
  }, [pathname]);

  useEffect(() => {
    if (consent === "denied" && window.gtag) {
      window.gtag("consent", "update", {
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
        analytics_storage: "denied",
      });
    }
  }, [consent]);

  if (!anyTrackingConfigured || !loaded) return null;

  const gtagId = tracking.ga4Id || tracking.googleAdsId;
  const consentGranted = `{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'}`;

  return (
    <>
      <Script id="consent-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('consent','default',${consentGranted});`}
      </Script>

      {tracking.gtmId && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(tracking.gtmId)});`}
        </Script>
      )}

      {gtagId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gtagId)}`} strategy="afterInteractive" />
          <Script id="gtag-config" strategy="afterInteractive">
            {`gtag('js',new Date());${tracking.ga4Id ? `gtag('config',${JSON.stringify(tracking.ga4Id)});` : ""}${tracking.googleAdsId ? `gtag('config',${JSON.stringify(tracking.googleAdsId)});` : ""}`}
          </Script>
        </>
      )}

      {tracking.metaPixelId && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(tracking.metaPixelId)});fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
