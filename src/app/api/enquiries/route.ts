import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { LIMITS, pickRelevant, textFields, validateEnquiry, type FileMeta, type FormKind, type TextField } from "@/lib/enquiry";
import { EmailError, sendEnquiryEmail, type EnquiryRecord, type UploadedPhoto } from "@/lib/server/email";
import { isLocale } from "@/i18n/config";

/* ------------------------------------------------------------------ */
/* Simple in-memory rate limit (per server instance).                  */
/* ------------------------------------------------------------------ */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

function clientIp(req: NextRequest): string {
  return (req.headers.get("x-forwarded-for")?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "unknown").trim();
}

/** Reject cross-site form posts. */
function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // non-browser clients; other checks still apply
  try {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Verify the file really is an image by its first bytes. */
function looksLikeImage(buf: Buffer): boolean {
  if (buf.length < 12) return false;
  const jpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const png = buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const webp = buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP";
  const heic = buf.subarray(4, 8).toString("ascii") === "ftyp";
  return jpeg || png || webp || heic;
}

function newReference(): string {
  const d = new Date();
  const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  return `UZB-${ymd}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

const MAX_BODY = LIMITS.maxFiles * LIMITS.maxFileBytes + 1024 * 1024;

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, error: "server" }, { status: 403 });

  const length = Number(req.headers.get("content-length") ?? 0);
  if (length > MAX_BODY) return NextResponse.json({ ok: false, error: "fileSize" }, { status: 413 });

  const ip = clientIp(req);
  if (rateLimited(ip)) return NextResponse.json({ ok: false, error: "rateLimit" }, { status: 429 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "server" }, { status: 400 });
  }

  // Honeypot: real visitors never fill this hidden field. Pretend success.
  if (String(form.get("website") ?? "").trim()) {
    return NextResponse.json({ ok: true, reference: newReference() });
  }

  const kind: FormKind = form.get("kind") === "contact" ? "contact" : "quote";
  const localeRaw = String(form.get("locale") ?? "pt");
  const locale = isLocale(localeRaw) ? localeRaw : "pt";
  const sourcePage = String(form.get("sourcePage") ?? "").slice(0, 300);

  const values: Partial<Record<TextField, string>> = {};
  for (const f of textFields) {
    const v = form.get(f);
    if (typeof v === "string") values[f] = v;
  }
  const consent = form.get("consent") === "on" || form.get("consent") === "true";
  const fileEntries = form.getAll("photos").filter((v): v is File => typeof v === "object" && v !== null && "arrayBuffer" in v && v.size > 0);
  const metas: FileMeta[] = fileEntries.map((f) => ({ name: f.name, type: f.type, size: f.size }));

  const errors = validateEnquiry(values, consent, metas, kind);
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 400 });

  const photos: UploadedPhoto[] = [];
  for (const file of fileEntries) {
    const data = Buffer.from(await file.arrayBuffer());
    if (!looksLikeImage(data)) return NextResponse.json({ ok: false, errors: { photos: "fileType" } }, { status: 400 });
    photos.push({ originalName: file.name.slice(0, 120), type: file.type, data });
  }

  const record: EnquiryRecord = {
    reference: newReference(),
    createdAt: new Date().toISOString(),
    kind,
    locale,
    sourcePage,
    fields: pickRelevant(values, kind) as Record<string, string>,
  };

  // Success is reported only after the email provider has accepted the email.
  // Nothing is stored on the server, so on failure the visitor is told the
  // truth (their form stays filled in, with WhatsApp/phone as alternatives)
  // and the contact details are logged so the lead can still be followed up.
  try {
    await sendEnquiryEmail(record, photos);
  } catch (err) {
    const code = err instanceof EmailError ? err.code : "unknown";
    const f = record.fields;
    console.error(
      `[enquiries] NOT DELIVERED ${record.reference} (${code}): ${(err as Error).message} | contact: ${f.name ?? ""} · ${f.phone ?? ""} · ${f.email ?? ""} · ${f.service ?? record.kind}`,
    );
    if (code === "tooLarge") return NextResponse.json({ ok: false, error: "fileSize" }, { status: 413 });
    return NextResponse.json({ ok: false, error: "server" }, { status: code === "notConfigured" ? 503 : 502 });
  }

  return NextResponse.json({ ok: true, reference: record.reference });
}

export function GET() {
  return NextResponse.json({ ok: false }, { status: 405, headers: { Allow: "POST" } });
}
