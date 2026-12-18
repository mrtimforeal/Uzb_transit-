# UZBETRANSIT TRANSPORTES LDA — Website

A commercial website for a licensed transport company in Lisbon: moving, store deliveries and construction waste collection. It's built for lead generation from Google Ads and Meta Ads.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Resend (email API). All pages are pre-rendered as static HTML. Only the enquiry API runs on the server.

---

## 1. Quick start

```bash
npm install
cp .env.example .env.local   # fill in the values you have
npm run dev                  # http://localhost:3000
```

Production:

```bash
npm run build
npm start                    # port 3000 (use -p to change it)
```

In development, any phone or WhatsApp button that isn't configured yet has a **dashed yellow outline**. That shows what is still missing. The outline never appears in production.

---

## 2. Before launch (checklist)

| # | What | Where |
|---|---|---|
| 1 | Final domain | `NEXT_PUBLIC_SITE_URL` |
| 2 | Contacts: phone, WhatsApp (+351 925 472 474) and email (ilhomovtim@gmail.com) are set in `src/config/site.ts`; env vars only override them | `NEXT_PUBLIC_PHONE`, `NEXT_PUBLIC_WHATSAPP`, `NEXT_PUBLIC_EMAIL` |
| 3 | Enquiry delivery by email (required: the form fails honestly without it) | `RESEND_API_KEY`, `MAIL_FROM`, `ENQUIRY_NOTIFY_TO` |
| 4 | Business hours (the defaults are an example: Mon–Fri 08:00–19:00, Sat 09:00–13:00) | `src/config/site.ts` or `NEXT_PUBLIC_HOURS_JSON` |
| 5 | Real photographs (the current images are placeholders) | `public/images` + `src/config/images.ts` |
| 6 | Service area list (example: Lisbon + neighbouring municipalities) | `home.areas.list` in `src/i18n/dictionaries/*.ts` |
| 7 | Tracking IDs (optional) | `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_GA4_ID`, … |
| 8 | Have a lawyer review the privacy policy | `privacy` in the dictionaries |
| 9 | Submit `https://<domain>/sitemap.xml` in Google Search Console | — |

`NEXT_PUBLIC_*` variables are baked in at **build** time, so run `npm run build` again after changing them.

Nothing is invented: no licence numbers, reviews, ratings, statistics or contact numbers. When a contact channel isn't configured, its buttons link to the Contact page and its row is hidden.

---

## 3. Structure

```
src/
  app/
    [lang]/layout.tsx          Shared layout (header, footer, WhatsApp, consent, JSON-LD)
    [lang]/page.tsx            Home page
    [lang]/[slug]/page.tsx     Every inner page, with localized slugs
    [lang]/opengraph-image.tsx Share image (until real photos exist)
    api/enquiries/route.ts     Form backend (validation, email delivery)
    sitemap.ts · robots.ts · icon.png · apple-icon.png (from scripts/build-logo.mjs)
  proxy.ts                     Redirects / → /pt (or en/ru based on browser/cookie)
  config/site.ts               Company data, contacts, hours  ← edit here
  config/images.ts             Image registry                 ← edit here
  config/tracking.ts           Tracking IDs (from env)
  i18n/config.ts               Languages and URLs of each page
  i18n/dictionaries/pt|en|ru   ALL site copy, per language ← edit here
  components/                  Header, Footer, EnquiryForm, ContactLink, …
  views/                       Inner pages (service, about, contact, quote, privacy)
  lib/enquiry.ts               Form rules (shared by browser and server)
  lib/server/email.ts          Enquiry email via the Resend HTTPS API
  lib/seo.ts                   Metadata, hreflang, structured data
  lib/analytics.ts             Event tracking with consent
```

### Pages and URLs

| Page | PT | EN | RU |
|---|---|---|---|
| Home | `/pt` | `/en` | `/ru` |
| Residential moves | `/pt/mudancas-residenciais` | `/en/residential-moving` | `/ru/kvartirnyj-pereezd` |
| Office moves | `/pt/mudancas-escritorios-empresas` | `/en/office-commercial-moving` | `/ru/ofisnyj-pereezd` |
| Deliveries | `/pt/entregas-lojas-empresas` | `/en/retail-business-deliveries` | `/ru/dostavka-dlya-magazinov` |
| Construction waste | `/pt/recolha-entulho` | `/en/construction-waste-removal` | `/ru/vyvoz-stroitelnogo-musora` |
| About | `/pt/sobre-nos` | `/en/about-us` | `/ru/o-kompanii` |
| Contact | `/pt/contactos` | `/en/contact` | `/ru/kontakty` |
| Quote | `/pt/pedir-orcamento` | `/en/request-a-quote` | `/ru/zapros-stoimosti` |
| Privacy | `/pt/politica-de-privacidade` | `/en/privacy-policy` | `/ru/politika-konfidencialnosti` |

For ad campaigns, point each ad at its service page. Each one already has the form with the service pre-selected. You can also send people to the quote page with a pre-selected service: `/pt/pedir-orcamento?service=residential|office|deliveries|waste`.

---

## 4. Forms and enquiries

- Dynamic fields for each service (residential, office, deliveries, waste, other), plus up to 6 photos (JPG/PNG/WEBP/HEIC, 8 MB each).
- Validation runs in the browser **and** on the server, using the same rules (`src/lib/enquiry.ts`). Messages appear in the visitor's language.
- Protections: honeypot, same-origin check, 5 submissions per IP every 10 minutes, a check that files really are images, and size limits.
- **The success message only appears after the email provider has accepted the email.** If delivery fails, the visitor sees an error with the WhatsApp/phone options, the form keeps what they typed, and the server log records the reference and contact details (`[enquiries] NOT DELIVERED …`) so the lead can still be followed up.

**Delivery:** each enquiry is emailed to `ENQUIRY_NOTIFY_TO` through the [Resend](https://resend.com) HTTPS API, with `Reply-To` set to the customer and all fields included. Photos are attached, reduced to JPEGs of at most 2000 px and stripped of metadata (GPS). Nothing is stored on the server, so no database or disk is needed. A retry of the same enquiry never sends a second email (idempotency key = reference).

**Resend setup:** create an account, verify your domain (DNS records shown by Resend), create an API key with sending access, and set `MAIL_FROM` to an address on that domain. Before the domain is verified, Resend only sends from `onboarding@resend.dev` to your own account address, which is enough for a first test.

---

## 5. Analytics and ads

Supported: **GTM, GA4, Google Ads (conversions) and Meta Pixel**. Nothing loads until:
1. the ID is set in the environment, **and**
2. the visitor clicks "Accept" in the cookie banner. The banner only appears when some ID is configured.

Events sent (to `dataLayer`, and to GA4/Meta when active):

| Event | When | Meta | Google Ads conversion |
|---|---|---|---|
| `generate_lead` | form submitted successfully | `Lead` | `NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL` |
| `whatsapp_click` | any WhatsApp button (with `source`) | `Contact` | `…_WHATSAPP_LABEL` |
| `phone_click` | any phone button | `Contact` | `…_PHONE_LABEL` |
| `quote_cta_click` | "Pedir orçamento" buttons | — | — |
| `service_page_view` | service page opened | `ViewContent` | — |
| `service_page_engaged` | 50% scroll on a service page | — | — |

If you use GTM, you can configure GA4/Ads/Meta tags inside GTM from these `dataLayer` events instead of filling in the individual IDs.

---

## 6. Editing content

- **Copy:** `src/i18n/dictionaries/pt.ts` is the reference. `en.ts` and `ru.ts` must have the same structure, and TypeScript reports any missing key.
- **Photos:** put `hero-van.jpg` (etc.) in `public/images/` and change `src` in `src/config/images.ts`. Recommended: landscape, ≥ 1800×1200, JPG/WEBP. Alt text lives in the dictionaries. Once the photos are real JPGs they are also used as the share image (Open Graph).
- **Colours/fonts:** `src/app/globals.css` (`@theme` block).

---

## 7. SEO

- Unique titles and descriptions per page and language, a single H1, semantic H2/H3.
- Canonical + `hreflang` (pt-PT, en, ru, x-default) on every page and in the sitemap.
- Structured data: `MovingCompany` (LocalBusiness), `Service`, `FAQPage`, `BreadcrumbList`. **No ratings or reviews.**
- `sitemap.xml`, `robots.txt` (set `NEXT_PUBLIC_NOINDEX=true` on staging), Open Graph/Twitter.
- Google Maps is loaded only on click (better performance and privacy).

---

## 8. Deployment

It is a Node.js app (pages are static, but the form API, the language redirect and image optimization need a server). On **Render**, create a **Web Service** (not a Static Site):

| Setting | Value |
|---|---|
| Root directory | the repository root (this folder) |
| Build command | `npm ci && npm run build` |
| Start command | `npm run start` |
| Health check path | `/pt` |
| Environment | `NODE_VERSION=24`, `NEXT_PUBLIC_SITE_URL`, `RESEND_API_KEY`, `MAIL_FROM`, `ENQUIRY_NOTIFY_TO` |

`NEXT_PUBLIC_SITE_URL` must be set **before** the build (the build fails on Render without it) and must be the final https origin without a trailing slash. Changing any `NEXT_PUBLIC_*` value needs a redeploy. No disk or database is required.

The same commands work on a VPS (behind Nginx/Caddy with HTTPS; allow request bodies of ~60 MB for photos) or with Docker.

---

## 9. Scripts

| Command | What it does |
|---|---|
| `npm run dev` | development server |
| `npm run build` | production build (also type-checks) |
| `npm start` | serve the build |
| `npm run lint` | ESLint |
| `node scripts/generate-placeholders.mjs` | regenerate the placeholder images |

## Logo and photos

- Logo: `node scripts/build-logo.mjs <logo.png|webp>` (transparent background) writes the header/footer logos to `public/brand/` with a content hash in the file name, records them in `src/config/brand.json`, and regenerates the favicon and home-screen icon. If the artwork layout changes, adjust the truck crop box in the script.
- Photos: `node scripts/import-photos.mjs <folder>` copies them to `public/images/work/` without EXIF/GPS data; edit the file map in the script and the registry in `src/config/images.ts`.
