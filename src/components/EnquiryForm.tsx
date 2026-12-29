"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import { CircleAlert, CircleCheck, ImagePlus, LoaderCircle, X } from "lucide-react";
import {
  LIMITS,
  acceptAttribute,
  isRequired,
  isService,
  optionValues,
  serviceFields,
  serviceValues,
  validateEnquiry,
  type ErrorCode,
  type FieldKey,
  type FormKind,
  type ServiceValue,
  type TextField,
} from "@/lib/enquiry";
import type { Dictionary } from "@/i18n/dictionaries/pt";
import type { Locale } from "@/i18n/config";
import { hasWhatsApp } from "@/config/site";
import { track } from "@/lib/analytics";
import { ContactLink } from "./ContactLink";
import { WhatsAppIcon } from "./icons";

type Props = {
  locale: Locale;
  dict: Dictionary["form"];
  kind?: FormKind;
  defaultService?: ServiceValue;
  /** Read ?service= from the URL (quote page). */
  serviceFromQuery?: boolean;
  privacyHref: string;
  whatsappCta: string;
};

type Status = "idle" | "submitting" | "success";
type Values = Record<TextField, string>;

const emptyValues = (service = ""): Values =>
  ({
    name: "", phone: "", email: "", service, collectionAddress: "", deliveryAddress: "", preferredDate: "",
    propertyType: "", propertySize: "", floor: "", lift: "", floorDestination: "", liftDestination: "",
    furnitureDetails: "", companyName: "", officeSize: "", equipmentDetails: "", goodsType: "", goodsQuantity: "",
    deliveryFrequency: "", wasteType: "", wasteVolume: "", jobType: "", description: "", comments: "",
  }) satisfies Values;

const textareaFields: TextField[] = ["furnitureDetails", "equipmentDetails", "description", "comments"];
const selectFields = Object.keys(optionValues) as (keyof typeof optionValues)[];
/** Fields that sit side by side on larger screens. */
const halfFields: TextField[] = ["propertyType", "propertySize", "floor", "lift", "floorDestination", "liftDestination", "companyName", "officeSize", "goodsType", "goodsQuantity", "deliveryFrequency", "wasteType", "wasteVolume", "jobType"];

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function EnquiryForm({ locale, dict, kind = "quote", defaultService, serviceFromQuery, privacyHref, whatsappCta }: Props) {
  const uid = useId();
  const [values, setValues] = useState<Values>(() => emptyValues(defaultService ?? ""));
  const [consent, setConsent] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, ErrorCode>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const [reference, setReference] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  // Pre-select the service from ?service=… on the quote page.
  useEffect(() => {
    if (!serviceFromQuery) return;
    const s = new URLSearchParams(window.location.search).get("service") ?? "";
    // Reading the URL is only possible after hydration on a static page.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isService(s)) setValues((v) => (v.service ? v : { ...v, service: s }));
  }, [serviceFromQuery]);

  const previews = useMemo(() => files.map((f) => ({ file: f, url: URL.createObjectURL(f) })), [files]);
  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p.url)), [previews]);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  const service = values.service;
  const dynamicFields: TextField[] = kind === "quote" && isService(service) ? serviceFields[service] : [];
  const byService = (dict.labelsByService as Record<string, Partial<Record<string, string>>>)[service] ?? {};
  const label = (f: TextField) => byService[f] ?? dict.fields[f];
  const errorText = (code?: ErrorCode) => (code ? (code === "invalid" ? dict.errors.required : dict.errors[code]) : "");

  const runValidation = (v: Values, c: boolean, fs: File[]) =>
    validateEnquiry(v, c, fs.map((f) => ({ name: f.name, type: f.type, size: f.size })), kind);

  const update = (field: TextField, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (submitted) setErrors(runValidation(next, consent, files));
  };

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const next = [...files, ...Array.from(list)].slice(0, LIMITS.maxFiles + 1);
    setFiles(next);
    setErrors((e) => {
      const all = runValidation(values, consent, next);
      return { ...e, photos: all.photos };
    });
    if (fileInput.current) fileInput.current.value = "";
  };

  const removeFile = (i: number) => {
    const next = files.filter((_, idx) => idx !== i);
    setFiles(next);
    setErrors((e) => ({ ...e, photos: runValidation(values, consent, next).photos }));
  };

  const focusFirstError = (errs: Partial<Record<FieldKey, ErrorCode>>) => {
    const first = Object.keys(errs)[0];
    if (!first) return;
    const el = formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`) ?? formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`);
    el?.focus();
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setServerError(null);
    const errs = runValidation(values, consent, files);
    setErrors(errs);
    if (Object.keys(errs).length) {
      focusFirstError(errs);
      return;
    }

    const body = new FormData();
    body.set("kind", kind);
    body.set("locale", locale);
    body.set("sourcePage", window.location.pathname);
    body.set("website", honeypot);
    body.set("consent", consent ? "true" : "false");
    const relevant = new Set<TextField>(["name", "phone", "email", "service", "preferredDate", "description", "comments", ...dynamicFields]);
    for (const f of relevant) if (values[f].trim()) body.set(f, values[f].trim());
    files.forEach((f) => body.append("photos", f, f.name));

    setStatus("submitting");
    try {
      const res = await fetch("/api/enquiries", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; reference?: string; errors?: Partial<Record<FieldKey, ErrorCode>>; error?: string };
      if (res.ok && data.ok && data.reference) {
        setReference(data.reference);
        setStatus("success");
        track("generate_lead", { form: kind, service: values.service || "none", locale });
        return;
      }
      setStatus("idle");
      if (data.errors) {
        setErrors(data.errors);
        setServerError(dict.errors.summary);
        focusFirstError(data.errors);
      } else if (res.status === 429) setServerError(dict.errors.rateLimit);
      else if (res.status === 413) setServerError(dict.errors.fileSize);
      else setServerError(dict.errors.server);
    } catch {
      setStatus("idle");
      setServerError(dict.errors.network);
    }
  };

  const reset = () => {
    setValues(emptyValues(defaultService ?? ""));
    setConsent(false);
    setFiles([]);
    setErrors({});
    setSubmitted(false);
    setStatus("idle");
    setReference("");
  };

  if (status === "success") {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="border border-line bg-white p-7 outline-none sm:p-10">
        <CircleCheck className="size-12 text-whatsapp" aria-hidden />
        <h3 className="mt-5 text-2xl font-bold">{dict.success.title}</h3>
        <p className="mt-3 leading-relaxed text-muted">{dict.success.text}</p>
        <p className="mt-6 inline-flex flex-col border-l-2 border-accent bg-mist px-4 py-3">
          <span className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">{dict.success.reference}</span>
          <span className="mt-1 font-mono text-lg font-semibold">{reference}</span>
        </p>
        {hasWhatsApp && (
          <div className="mt-7">
            <p className="text-sm text-muted">{dict.success.whatsapp}</p>
            <ContactLink kind="whatsapp" locale={locale} source="form_success" message={`${dict.success.whatsappMessage} ${reference}`} className="btn-whatsapp mt-3">
              <WhatsAppIcon /> {whatsappCta}
            </ContactLink>
          </div>
        )}
        <button type="button" onClick={reset} className="link-arrow mt-8 text-sm">
          {dict.success.another}
        </button>
      </div>
    );
  }

  const fieldId = (f: string) => `${uid}-${f}`;

  const renderField = (f: TextField) => {
    const required = isRequired(f, service, kind);
    const err = errors[f];
    const common = {
      id: fieldId(f),
      name: f,
      value: values[f],
      "aria-invalid": err ? true : undefined,
      "aria-describedby": err ? `${fieldId(f)}-err` : undefined,
      "aria-required": required || undefined,
      className: "field",
      onChange: (e: { target: { value: string } }) => update(f, e.target.value),
    };
    const placeholder = (dict.placeholders as Partial<Record<TextField, string>>)[f];
    let control: React.ReactNode;

    if (f === "service" || (selectFields as string[]).includes(f)) {
      const opts =
        f === "service"
          ? serviceValues.map((s) => [s, dict.options.service[s]] as const)
          : (optionValues[f as keyof typeof optionValues] as readonly string[]).map((o) => {
              const group = (f === "liftDestination" ? "lift" : f) as keyof typeof dict.options;
              return [o, (dict.options[group] as Record<string, string>)[o]] as const;
            });
      control = (
        <select {...common}>
          <option value="">{dict.select}</option>
          {opts.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      );
    } else if (textareaFields.includes(f)) {
      control = <textarea {...common} rows={f === "description" ? 4 : 3} placeholder={placeholder} maxLength={LIMITS.longText} className="field min-h-28 resize-y" />;
    } else if (f === "preferredDate") {
      control = <input {...common} type="date" min={todayIso()} />;
    } else {
      const type = f === "email" ? "email" : f === "phone" ? "tel" : "text";
      const autoComplete = { name: "name", phone: "tel", email: "email", companyName: "organization" }[f as string] ?? (f.includes("Address") ? "street-address" : "off");
      control = <input {...common} type={type} inputMode={f === "phone" ? "tel" : f === "email" ? "email" : undefined} autoComplete={autoComplete} placeholder={placeholder} maxLength={LIMITS.shortText} />;
    }

    return (
      <div key={f} className={halfFields.includes(f) || ["phone", "email", "service", "preferredDate"].includes(f) ? "sm:col-span-1" : "sm:col-span-2"}>
        <label htmlFor={fieldId(f)} className="field-label">
          {label(f)}
          {required && <span className="text-accent"> *</span>}
        </label>
        {control}
        {err && (
          <p id={`${fieldId(f)}-err`} className="field-error">
            {errorText(err)}
          </p>
        )}
      </div>
    );
  };

  const hasErrors = submitted && Object.keys(errors).length > 0;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="border border-line bg-white p-5 sm:p-8 lg:p-10" aria-busy={status === "submitting"}>
      {(serverError || hasErrors) && (
        <div role="alert" className="mb-6 flex gap-3 border-l-2 border-red-600 bg-red-50 px-4 py-3 text-sm text-red-800">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>{serverError ?? dict.errors.summary}</p>
        </div>
      )}

      <fieldset>
        <legend className="font-display text-lg font-bold">{dict.sectionAbout}</legend>
        <p className="mt-1 text-sm text-muted">{dict.requiredHint}</p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {renderField("name")}
          {renderField("phone")}
          {renderField("email")}
          {renderField("service")}
        </div>
      </fieldset>

      {dynamicFields.length > 0 && (
        <fieldset className="mt-9 animate-rise border-t border-line pt-8">
          <legend className="float-left mb-5 w-full font-display text-lg font-bold">
            {dict.sectionDetails} <span className="font-normal text-muted">· {dict.options.service[service as ServiceValue]}</span>
          </legend>
          <div className="clear-both grid gap-5 sm:grid-cols-2">
            {dynamicFields.map(renderField)}
            {renderField("preferredDate")}
          </div>
        </fieldset>
      )}

      <fieldset className="mt-9 border-t border-line pt-8">
        <legend className="float-left mb-5 w-full font-display text-lg font-bold">{dict.sectionExtra}</legend>
        <div className="clear-both grid gap-5 sm:grid-cols-2">
          {dynamicFields.length === 0 && kind === "quote" && renderField("preferredDate")}
          {renderField("description")}
          {kind === "quote" && renderField("comments")}

          {kind === "quote" && (
            <div className="sm:col-span-2">
              <span className="field-label">{dict.fields.photos}</span>
              <div className="flex flex-wrap gap-3">
                {previews.map((p, i) => (
                  <div key={p.url} className="relative size-24 overflow-hidden border border-line bg-mist">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.url} alt={p.file.name} className="h-full w-full object-cover" />
                    <button type="button" onClick={() => removeFile(i)} className="absolute top-1 right-1 flex size-7 items-center justify-center bg-navy-900/80 text-white hover:bg-navy-900" aria-label={`${dict.photos.remove}: ${p.file.name}`}>
                      <X className="size-4" />
                    </button>
                  </div>
                ))}
                {files.length < LIMITS.maxFiles && (
                  <button
                    type="button"
                    data-field="photos"
                    onClick={() => fileInput.current?.click()}
                    className="flex size-24 flex-col items-center justify-center gap-1.5 border border-dashed border-navy-200 text-center text-xs font-medium text-muted transition-colors hover:border-accent hover:text-accent"
                  >
                    <ImagePlus className="size-6" aria-hidden />
                    {dict.photos.choose}
                  </button>
                )}
              </div>
              <input ref={fileInput} type="file" accept={acceptAttribute} multiple className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => addFiles(e.target.files)} />
              <p className="mt-2 text-sm text-muted">{dict.photos.hint}</p>
              {errors.photos && <p className="field-error">{errorText(errors.photos)}</p>}
            </div>
          )}
        </div>
      </fieldset>

      {/* Honeypot — hidden from people, tempting for bots */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
        </label>
      </div>

      <div className="mt-8 border-t border-line pt-6">
        <label className="flex cursor-pointer gap-3 text-sm leading-relaxed text-muted">
          <input
            type="checkbox"
            name="consent"
            checked={consent}
            onChange={(e) => {
              setConsent(e.target.checked);
              if (submitted) setErrors(runValidation(values, e.target.checked, files));
            }}
            aria-invalid={errors.consent ? true : undefined}
            className="mt-0.5 size-5 shrink-0 accent-accent"
          />
          <span>
            {dict.fields.consent}{" "}
            <Link href={privacyHref} target="_blank" className="font-medium text-ink underline underline-offset-2">
              {dict.fields.consentLink}
            </Link>
            . <span className="text-accent">*</span>
          </span>
        </label>
        {errors.consent && <p className="field-error">{errorText(errors.consent)}</p>}

        <button type="submit" className="btn-primary mt-6 w-full sm:w-auto" disabled={status === "submitting"}>
          {status === "submitting" ? (
            <>
              <LoaderCircle className="size-5 animate-spin" aria-hidden /> {dict.submitting}
            </>
          ) : kind === "quote" ? (
            dict.submit
          ) : (
            dict.submitContact
          )}
        </button>
      </div>
    </form>
  );
}
