"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

/** Service page engagement: a view event, plus one event at 50 % scroll depth. */
export function ServiceTracker({ service, locale }: { service: string; locale: string }) {
  useEffect(() => {
    track("service_page_view", { service, locale });
    let sent = false;
    const onScroll = () => {
      if (sent) return;
      const depth = (window.scrollY + window.innerHeight) / document.documentElement.scrollHeight;
      if (depth >= 0.5) {
        sent = true;
        track("service_page_engaged", { service, locale });
        window.removeEventListener("scroll", onScroll);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [service, locale]);
  return null;
}
