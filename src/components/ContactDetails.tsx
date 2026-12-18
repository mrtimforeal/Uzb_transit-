import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { fullAddress, hasEmail, hasPhone, hasWhatsApp, mapsDirectionsUrl, site } from "@/config/site";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/pt";
import { ContactLink } from "./ContactLink";
import { WhatsAppIcon } from "./icons";

const isDev = process.env.NODE_ENV !== "production";

function Row({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4 border-b border-line py-5 first:pt-0 last:border-0">
      <span className="flex size-11 shrink-0 items-center justify-center bg-mist text-accent">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">{label}</p>
        <div className="mt-1 text-[1.02rem] text-ink">{children}</div>
      </div>
    </div>
  );
}

/** Address, phone, WhatsApp and email. Unconfigured channels are hidden in production. */
export function ContactDetails({ locale, common }: { locale: Locale; common: Dictionary["common"] }) {
  const placeholder = <span className="text-muted italic">{common.notConfigured}</span>;
  return (
    <div>
      <Row icon={<MapPin className="size-5" aria-hidden />} label={common.labels.address}>
        <address className="not-italic">
          <strong className="font-semibold">{site.legalName}</strong>
          <br />
          {site.address.street}
          <br />
          {site.address.postalCode} {site.address.city}, {site.address.country}
        </address>
        <a href={mapsDirectionsUrl} target="_blank" rel="noopener noreferrer" className="link-arrow mt-2 text-sm" aria-label={`${common.cta.directions}: ${fullAddress}`}>
          <Navigation className="size-4" aria-hidden /> {common.cta.directions}
        </a>
      </Row>
      {(hasPhone || isDev) && (
        <Row icon={<Phone className="size-5" aria-hidden />} label={common.labels.phone}>
          {hasPhone ? (
            <ContactLink kind="phone" locale={locale} source="contact_details" className="font-semibold hover:text-accent">
              {site.contact.phoneDisplay}
            </ContactLink>
          ) : (
            placeholder
          )}
        </Row>
      )}
      {(hasWhatsApp || isDev) && (
        <Row icon={<WhatsAppIcon className="size-5" />} label={common.labels.whatsapp}>
          {hasWhatsApp ? (
            <ContactLink kind="whatsapp" locale={locale} source="contact_details" message={common.whatsappMessage} className="font-semibold hover:text-whatsapp">
              +{site.contact.whatsappNumber}
            </ContactLink>
          ) : (
            placeholder
          )}
        </Row>
      )}
      {(hasEmail || isDev) && (
        <Row icon={<Mail className="size-5" aria-hidden />} label={common.labels.email}>
          {hasEmail ? (
            <a href={`mailto:${site.contact.email}`} className="font-semibold break-all hover:text-accent">
              {site.contact.email}
            </a>
          ) : (
            placeholder
          )}
        </Row>
      )}
    </div>
  );
}

export function BusinessHours({ common }: { common: Dictionary["common"] }) {
  const rows = [1, 2, 3, 4, 5, 6, 7].map((day) => {
    const slot = site.hours.find((h) => h.days.includes(day));
    return { day, label: common.days[day - 1], value: slot ? `${slot.opens} – ${slot.closes}` : common.closed, open: Boolean(slot) };
  });
  return (
    <div>
      <p className="flex items-center gap-2 font-display text-lg font-bold">
        <Clock className="size-5 text-accent" aria-hidden /> {common.labels.hours}
      </p>
      <dl className="mt-4 divide-y divide-line border-y border-line text-[0.95rem]">
        {rows.map((r) => (
          <div key={r.day} className="flex justify-between py-2.5">
            <dt className="text-muted">{r.label}</dt>
            <dd className={r.open ? "font-semibold tabular-nums" : "text-muted"}>{r.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-muted">{common.hoursNote}</p>
    </div>
  );
}
