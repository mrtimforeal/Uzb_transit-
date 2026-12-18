/**
 * Central business configuration.
 *
 * Contact details and tracking IDs come from environment variables so they
 * can be added later without touching the code (see .env.example).
 * Nothing here is invented: when a value is missing, the related UI falls
 * back gracefully (e.g. phone CTAs link to the contact page instead).
 */

function clean(value: string | undefined): string {
  return (value ?? "").trim();
}

/** Keep digits only, as required by wa.me links. */
function digitsOnly(value: string): string {
  return value.replace(/[^\d]/g, "");
}

// Company mobile (phone + WhatsApp). Environment variables override these.
const DEFAULT_PHONE = "+351 925 472 474";
const phoneDisplay = clean(process.env.NEXT_PUBLIC_PHONE) || DEFAULT_PHONE;
const whatsappRaw = clean(process.env.NEXT_PUBLIC_WHATSAPP) || DEFAULT_PHONE;

export const site = {
  legalName: "UZBETRANSIT TRANSPORTES LDA",
  brandName: "UZBETRANSIT",
  url: clean(process.env.NEXT_PUBLIC_SITE_URL).replace(/\/$/, "") || "http://localhost:3000",
  yearsExperience: 7,
  address: {
    street: "Rua Alves Torgo 19A",
    postalCode: "1000-032",
    city: "Lisboa",
    country: "Portugal",
    countryCode: "PT",
  },
  contact: {
    phoneDisplay,
    phoneHref: phoneDisplay ? `tel:${phoneDisplay.replace(/[^\d+]/g, "")}` : "",
    whatsappNumber: digitsOnly(whatsappRaw),
    email: clean(process.env.NEXT_PUBLIC_EMAIL) || "ilhomovtim@gmail.com",
  },
  /**
   * Business hours. Edit freely; `days` uses ISO weekday numbers (1 = Monday).
   * Set NEXT_PUBLIC_HOURS_JSON to override without a code change, e.g.
   * [{"days":[1,2,3,4,5],"opens":"08:00","closes":"19:00"},{"days":[6],"opens":"09:00","closes":"13:00"}]
   */
  hours: parseHours(process.env.NEXT_PUBLIC_HOURS_JSON) ?? [
    { days: [1, 2, 3, 4, 5], opens: "08:00", closes: "19:00" },
    { days: [6], opens: "09:00", closes: "13:00" },
  ],
} as const;

export type OpeningHours = { days: number[]; opens: string; closes: string };

function parseHours(raw: string | undefined): OpeningHours[] | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as OpeningHours[]) : null;
  } catch {
    return null;
  }
}

export const hasPhone = Boolean(site.contact.phoneDisplay);
export const hasWhatsApp = Boolean(site.contact.whatsappNumber);
export const hasEmail = Boolean(site.contact.email);

export function whatsappLink(message?: string): string {
  if (!hasWhatsApp) return "";
  const base = `https://wa.me/${site.contact.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const fullAddress = `${site.address.street}, ${site.address.postalCode} ${site.address.city}, ${site.address.country}`;

export const mapsQuery = encodeURIComponent(
  `${site.legalName}, ${site.address.street}, ${site.address.postalCode} ${site.address.city}`,
);
export const mapsEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(
  `${site.address.street}, ${site.address.postalCode} ${site.address.city}`,
)}&z=16&output=embed`;
export const mapsDirectionsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
