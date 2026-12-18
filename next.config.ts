import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  // Classic static generation: every page is prerendered at build time for
  // the three locales (see generateStaticParams in src/app/[lang]).
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    // Photos in public/ are already resized and compressed by scripts/import-photos.mjs,
    // so they are served as-is. On-the-fly re-encoding stalled on small hosting
    // instances (requests hung with no response and photos never appeared).
    unoptimized: true,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

/**
 * NEXT_PUBLIC_SITE_URL feeds canonical URLs, hreflang, sitemap.xml, robots.txt
 * and structured data, and is baked into the pages at build time. A production
 * build on a hosting platform (Render sets RENDER, most CI sets CI) fails
 * without it, instead of publishing "http://localhost:3000" links.
 */
function checkSiteUrl() {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim();
  const onHost = Boolean(process.env.RENDER || process.env.CI);
  if (!raw) {
    const msg = "NEXT_PUBLIC_SITE_URL is not set: canonical URLs and the sitemap would point to http://localhost:3000.";
    if (onHost) throw new Error(`${msg} Set it (e.g. https://www.your-domain.pt) in the hosting environment and rebuild.`);
    console.warn(`⚠ ${msg} Fine for a local test build only.`);
    return;
  }
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(`NEXT_PUBLIC_SITE_URL is not a valid URL: "${raw}"`);
  }
  if (onHost && url.protocol !== "https:") throw new Error(`NEXT_PUBLIC_SITE_URL must start with https:// (got "${raw}")`);
  if (url.pathname !== "/" || url.search || url.hash) throw new Error(`NEXT_PUBLIC_SITE_URL must be the bare origin, e.g. https://www.your-domain.pt (got "${raw}")`);
}

export default function config(phase: string): NextConfig {
  if (phase === PHASE_PRODUCTION_BUILD) checkSiteUrl();
  return nextConfig;
}
