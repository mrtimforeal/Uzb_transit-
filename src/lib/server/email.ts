import "server-only";
import sharp from "sharp";
import { pt } from "@/i18n/dictionaries/pt";

/**
 * Delivers every enquiry to the company by email through the Resend HTTPS API
 * (https://resend.com/docs/api-reference/emails/send-email).
 *
 * Nothing is stored on the server: an enquiry counts as received only when the
 * provider confirms it accepted the email. Configure with RESEND_API_KEY,
 * MAIL_FROM and ENQUIRY_NOTIFY_TO (see .env.example).
 */

export type EnquiryRecord = {
  reference: string;
  createdAt: string;
  kind: "quote" | "contact";
  locale: string;
  sourcePage: string;
  fields: Record<string, string>;
};

export type UploadedPhoto = { originalName: string; type: string; data: Buffer };

/** Attachments are sent base64-encoded; the provider accepts up to 40 MB per email. */
const MAX_ATTACHMENT_BYTES = 28 * 1024 * 1024;
const API_TIMEOUT_MS = 20_000;

export class EmailError extends Error {
  constructor(
    message: string,
    readonly code: "notConfigured" | "tooLarge" | "rejected" | "unreachable",
  ) {
    super(message);
  }
}

function env(name: string) {
  return (process.env[name] ?? "").trim();
}

export function emailConfigured(): boolean {
  return Boolean(env("RESEND_API_KEY") && env("MAIL_FROM") && env("ENQUIRY_NOTIFY_TO"));
}

/** Test hook: lets local tests point at a mock API. Ignored in production. */
function apiUrl(): string {
  const override = process.env.NODE_ENV !== "production" ? env("RESEND_API_URL") : "";
  return override || "https://api.resend.com/emails";
}

const LABELS: Record<string, string> = {
  name: "Nome",
  phone: "Telefone",
  email: "Email",
  service: "Serviço",
  collectionAddress: "Morada de recolha / local",
  deliveryAddress: "Morada de entrega / destino",
  preferredDate: "Data pretendida",
  propertyType: "Tipo de imóvel",
  propertySize: "Tipologia",
  floor: "Andar (origem)",
  lift: "Elevador (origem)",
  floorDestination: "Andar (destino)",
  liftDestination: "Elevador (destino)",
  furnitureDetails: "Móveis / volumes",
  companyName: "Empresa",
  officeSize: "Dimensão do escritório",
  equipmentDetails: "Equipamento",
  goodsType: "Tipo de mercadoria",
  goodsQuantity: "Quantidade",
  deliveryFrequency: "Frequência",
  wasteType: "Tipo de resíduos",
  wasteVolume: "Volume estimado",
  jobType: "Tipo de trabalho",
  description: "Descrição",
  comments: "Comentários",
};

/** Select fields arrive as codes ("assembly"); show the Portuguese option text instead. */
function displayValue(field: string, value: string): string {
  const group = field === "liftDestination" ? "lift" : field;
  const options = (pt.form.options as Record<string, Record<string, string>>)[group];
  return options?.[value] ?? value;
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Strip a header-breaking character from a display name. */
function safeName(s: string) {
  return s.replace(/[\r\n<>"]/g, " ").trim();
}

/**
 * Shrinks phone photos (often 4–8 MB) to ~0.3–1 MB JPEGs and removes their
 * metadata (e.g. GPS). Formats sharp cannot decode (some HEIC) are attached
 * unchanged.
 */
async function toAttachment(photo: UploadedPhoto, index: number): Promise<{ filename: string; data: Buffer }> {
  try {
    const data = await sharp(photo.data, { failOn: "none" })
      .rotate()
      .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 80, mozjpeg: true })
      .toBuffer();
    return { filename: `foto-${index + 1}.jpg`, data };
  } catch {
    const ext = (photo.originalName.toLowerCase().split(".").pop() ?? "").replace(/[^a-z0-9]/g, "").slice(0, 5) || "bin";
    return { filename: `foto-${index + 1}.${ext}`, data: photo.data };
  }
}

/** Resolves only when the provider has accepted the email; throws EmailError otherwise. */
export async function sendEnquiryEmail(record: EnquiryRecord, photos: UploadedPhoto[]): Promise<{ id: string }> {
  if (!emailConfigured()) {
    throw new EmailError("RESEND_API_KEY, MAIL_FROM and ENQUIRY_NOTIFY_TO must be set", "notConfigured");
  }

  const attachments = await Promise.all(photos.map(toAttachment));
  const total = attachments.reduce((n, a) => n + a.data.length, 0);
  if (total > MAX_ATTACHMENT_BYTES) {
    throw new EmailError(`attachments too large (${total} bytes)`, "tooLarge");
  }

  const entries = Object.entries(record.fields).map(([k, v]) => [k, displayValue(k, v)] as const);
  const rows = entries
    .map(([k, v]) => `<tr><th align="left" style="padding:6px 12px;background:#f3f5f8;vertical-align:top">${escapeHtml(LABELS[k] ?? k)}</th><td style="padding:6px 12px;white-space:pre-wrap">${escapeHtml(v)}</td></tr>`)
    .join("");
  const text = entries.map(([k, v]) => `${LABELS[k] ?? k}: ${v}`).join("\n");

  const kindLabel = record.kind === "quote" ? "Pedido de orçamento" : "Mensagem de contacto";
  const service = record.fields.service ? ` — ${displayValue("service", record.fields.service)}` : "";
  const customerEmail = record.fields.email;

  const body = {
    from: env("MAIL_FROM"),
    to: env("ENQUIRY_NOTIFY_TO")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    ...(customerEmail ? { reply_to: `${safeName(record.fields.name ?? "")} <${customerEmail}>` } : {}),
    subject: `[${record.reference}] ${kindLabel}${service} — ${safeName(record.fields.name ?? "")}`,
    text: `${kindLabel} ${record.reference}\nData: ${record.createdAt}\nIdioma: ${record.locale}\nPágina: ${record.sourcePage}\n\n${text}\n\nFotografias anexadas: ${attachments.length}`,
    html: `<div style="font-family:Arial,sans-serif;color:#0b1f3a"><h2 style="margin:0 0 4px">${kindLabel}</h2><p style="margin:0 0 16px;color:#5b6b80">Ref. ${record.reference} · ${record.createdAt} · ${record.locale.toUpperCase()} · ${escapeHtml(record.sourcePage)}</p><table cellspacing="0" style="border-collapse:collapse;font-size:14px">${rows}</table><p style="color:#5b6b80;font-size:13px">Fotografias anexadas: ${attachments.length}</p></div>`,
    attachments: attachments.map((a) => ({ filename: a.filename, content: a.data.toString("base64") })),
  };

  let res: Response;
  try {
    res = await fetch(apiUrl(), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env("RESEND_API_KEY")}`,
        "Content-Type": "application/json",
        // A retry of the same enquiry never produces a second email.
        "Idempotency-Key": record.reference,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    });
  } catch (err) {
    throw new EmailError(`email API unreachable: ${(err as Error).message}`, "unreachable");
  }

  const json = (await res.json().catch(() => ({}))) as { id?: string; message?: string; name?: string };
  if (!res.ok || !json.id) {
    throw new EmailError(`email API rejected the message (HTTP ${res.status}${json.name ? ` ${json.name}` : ""}: ${json.message ?? "no details"})`, "rejected");
  }
  return { id: json.id };
}
