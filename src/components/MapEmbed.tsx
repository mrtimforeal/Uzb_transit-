"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
import { mapsEmbedUrl, site } from "@/config/site";

/**
 * Click-to-load Google Map: no request to Google until the visitor asks,
 * which keeps the page fast and avoids third-party cookies by default.
 */
export function MapEmbed({ labels }: { labels: { load: string; notice: string; frameTitle: string } }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-navy-900 sm:aspect-[16/10]">
      {show ? (
        <iframe
          src={mapsEmbedUrl}
          title={labels.frameTitle}
          className="absolute inset-0 h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
          <div
            aria-hidden
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                "linear-gradient(var(--color-navy-600) 1px, transparent 1px), linear-gradient(90deg, var(--color-navy-600) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
            }}
          />
          <MapPin className="relative size-10 text-accent" aria-hidden />
          <p className="relative mt-3 font-display text-lg font-bold text-white">
            {site.address.street}, {site.address.postalCode} {site.address.city}
          </p>
          <button type="button" className="btn-primary relative mt-5 !min-h-11 !text-sm" onClick={() => setShow(true)}>
            {labels.load}
          </button>
          <p className="relative mt-3 max-w-sm text-xs text-navy-200">{labels.notice}</p>
        </div>
      )}
    </div>
  );
}
