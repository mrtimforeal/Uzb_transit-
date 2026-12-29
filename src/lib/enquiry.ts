/**
 * Enquiry form definition and validation, shared by the browser (instant
 * feedback) and the API route (authoritative check). Pure TypeScript, no
 * server-only imports.
 */

export const serviceValues = ["residential", "office", "deliveries", "waste", "handyman", "other"] as const;
export type ServiceValue = (typeof serviceValues)[number];

export const optionValues = {
  propertyType: ["apartment", "house", "room", "storage", "other"],
  propertySize: ["t0t1", "t2", "t3", "t4", "partial"],
  lift: ["yes", "no", "unknown"],
  liftDestination: ["yes", "no", "unknown"],
  officeSize: ["small", "medium", "large", "xlarge"],
  goodsType: ["furniture", "construction", "appliances", "retail", "other"],
  deliveryFrequency: ["once", "weekly", "regular"],
  wasteType: ["rubble", "renovation", "demolition", "mixed"],
  jobType: ["assembly", "mounting", "repairs", "replacement", "painting", "other"],
  wasteVolume: ["xs", "s", "m", "l", "unknown"],
} as const;

export const textFields = [
  "name",
  "phone",
  "email",
  "service",
  "collectionAddress",
  "deliveryAddress",
  "preferredDate",
  "propertyType",
  "propertySize",
  "floor",
  "lift",
  "floorDestination",
  "liftDestination",
  "furnitureDetails",
  "companyName",
  "officeSize",
  "equipmentDetails",
  "goodsType",
  "goodsQuantity",
  "deliveryFrequency",
  "wasteType",
  "wasteVolume",
  "jobType",
  "description",
  "comments",
] as const;
export type TextField = (typeof textFields)[number];
export type FieldKey = TextField | "consent" | "photos";

/** Service-specific fields, in display order. */
export const serviceFields: Record<ServiceValue, TextField[]> = {
  residential: [
    "collectionAddress",
    "deliveryAddress",
    "propertyType",
    "propertySize",
    "floor",
    "lift",
    "floorDestination",
    "liftDestination",
    "furnitureDetails",
  ],
  office: [
    "companyName",
    "officeSize",
    "collectionAddress",
    "deliveryAddress",
    "floor",
    "lift",
    "floorDestination",
    "liftDestination",
    "equipmentDetails",
  ],
  deliveries: ["companyName", "collectionAddress", "deliveryAddress", "goodsType", "goodsQuantity", "deliveryFrequency"],
  waste: ["collectionAddress", "wasteType", "wasteVolume", "floor", "lift"],
  handyman: ["collectionAddress", "jobType", "floor", "lift"],
  other: ["collectionAddress", "deliveryAddress", "floor", "lift"],
};

const requiredByService: Record<ServiceValue, TextField[]> = {
  residential: ["collectionAddress", "deliveryAddress", "propertyType"],
  office: ["companyName", "collectionAddress", "deliveryAddress"],
  deliveries: ["collectionAddress", "deliveryAddress", "goodsType"],
  waste: ["collectionAddress", "wasteType", "wasteVolume"],
  handyman: ["collectionAddress", "jobType"],
  other: ["collectionAddress"],
};

export type FormKind = "quote" | "contact";

export function isRequired(field: TextField, service: string, kind: FormKind): boolean {
  if (["name", "phone", "email"].includes(field)) return true;
  if (kind === "contact") return false;
  if (field === "service") return true;
  return isService(service) && requiredByService[service].includes(field);
}

export function isService(v: string): v is ServiceValue {
  return (serviceValues as readonly string[]).includes(v);
}

export const LIMITS = {
  shortText: 200,
  longText: 3000,
  maxFiles: 6,
  maxFileBytes: 8 * 1024 * 1024,
};

export const acceptedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
const acceptedExtensions = [".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"];
export const acceptAttribute = [...acceptedImageTypes, ...acceptedExtensions].join(",");

export type ErrorCode =
  | "required"
  | "email"
  | "phone"
  | "date"
  | "tooLong"
  | "consent"
  | "fileType"
  | "fileSize"
  | "fileCount"
  | "invalid";

export type FileMeta = { name: string; type: string; size: number };

const longFields: TextField[] = ["furnitureDetails", "equipmentDetails", "description", "comments"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isAcceptedImage(file: FileMeta): boolean {
  const ext = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
  // Some browsers report HEIC files with an empty MIME type, so the extension also counts.
  return acceptedImageTypes.includes(file.type) || acceptedExtensions.includes(ext);
}

/** Returns a map of field → error code. Empty object means valid. */
export function validateEnquiry(
  values: Partial<Record<TextField, string>>,
  consent: boolean,
  files: FileMeta[],
  kind: FormKind,
  today: Date = new Date(),
): Partial<Record<FieldKey, ErrorCode>> {
  const errors: Partial<Record<FieldKey, ErrorCode>> = {};
  const service = (values.service ?? "").trim();
  const visible = new Set<TextField>(["name", "phone", "email", "service", "preferredDate", "description", "comments"]);
  if (kind === "quote" && isService(service)) serviceFields[service].forEach((f) => visible.add(f));

  for (const field of textFields) {
    const value = (values[field] ?? "").trim();
    if (!visible.has(field)) continue;
    if (!value) {
      if (isRequired(field, service, kind)) errors[field] = "required";
      continue;
    }
    const max = longFields.includes(field) ? LIMITS.longText : LIMITS.shortText;
    if (value.length > max) {
      errors[field] = "tooLong";
      continue;
    }
    if (field === "email" && !EMAIL_RE.test(value)) errors.email = "email";
    if (field === "phone") {
      const digits = value.replace(/\D/g, "");
      if (!/^[+\d\s().-]+$/.test(value) || digits.length < 9 || digits.length > 15) errors.phone = "phone";
    }
    if (field === "service" && !isService(value)) errors.service = "invalid";
    if (field === "preferredDate") {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
      if (!m) errors.preferredDate = "date";
      else {
        const chosen = Date.UTC(+m[1], +m[2] - 1, +m[3]);
        // one day of tolerance for time-zone differences
        const floor = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()) - 86_400_000;
        if (Number.isNaN(chosen) || chosen < floor) errors.preferredDate = "date";
      }
    }
    if (field in optionValues) {
      const allowed = optionValues[field as keyof typeof optionValues] as readonly string[];
      if (!allowed.includes(value)) errors[field] = "invalid";
    }
  }

  if (!consent) errors.consent = "consent";

  if (files.length > LIMITS.maxFiles) errors.photos = "fileCount";
  else if (files.some((f) => !isAcceptedImage(f))) errors.photos = "fileType";
  else if (files.some((f) => f.size > LIMITS.maxFileBytes)) errors.photos = "fileSize";

  return errors;
}

/** Keep only the fields that apply to the chosen service. */
export function pickRelevant(values: Partial<Record<TextField, string>>, kind: FormKind): Partial<Record<TextField, string>> {
  const service = (values.service ?? "").trim();
  const keep = new Set<TextField>(["name", "phone", "email", "service", "preferredDate", "description", "comments"]);
  if (kind === "quote" && isService(service)) serviceFields[service].forEach((f) => keep.add(f));
  const out: Partial<Record<TextField, string>> = {};
  for (const f of keep) {
    const v = (values[f] ?? "").trim();
    if (v) out[f] = v;
  }
  return out;
}
