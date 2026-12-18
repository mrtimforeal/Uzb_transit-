/**
 * Tracking IDs. All optional; nothing loads until an ID is supplied AND the
 * visitor has accepted analytics/marketing cookies in the consent banner.
 */
function clean(v: string | undefined) {
  return (v ?? "").trim();
}

export const tracking = {
  gtmId: clean(process.env.NEXT_PUBLIC_GTM_ID), // GTM-XXXXXXX
  ga4Id: clean(process.env.NEXT_PUBLIC_GA4_ID), // G-XXXXXXXXXX
  googleAdsId: clean(process.env.NEXT_PUBLIC_GOOGLE_ADS_ID), // AW-XXXXXXXXX
  googleAdsLeadLabel: clean(process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL),
  googleAdsWhatsappLabel: clean(process.env.NEXT_PUBLIC_GOOGLE_ADS_WHATSAPP_LABEL),
  googleAdsPhoneLabel: clean(process.env.NEXT_PUBLIC_GOOGLE_ADS_PHONE_LABEL),
  metaPixelId: clean(process.env.NEXT_PUBLIC_META_PIXEL_ID),
};

export const anyTrackingConfigured = Boolean(
  tracking.gtmId || tracking.ga4Id || tracking.googleAdsId || tracking.metaPixelId,
);
