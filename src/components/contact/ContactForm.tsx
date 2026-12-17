"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { commonFields, contactPage, enquiryTypes, type EnquiryTypeId, type FormField } from "@/content/contact";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { fieldsFor, validateEnquiry } from "@/lib/enquiry";

type Values = Record<string, string | string[]>;
type Status = "idle" | "sending" | "success";

const ease = [0.16, 1, 0.3, 1] as const;

const inputClass =
  "peer w-full rounded-none border-0 border-b border-line bg-transparent px-0 py-2.5 text-base text-ink placeholder:text-muted/60 transition-colors focus:border-forest focus:ring-0 focus:outline-none aria-[invalid=true]:border-red-600";

function Field({
  field,
  value,
  error,
  onChange,
  formId,
}: {
  field: FormField;
  value: string | string[] | undefined;
  error?: string;
  onChange: (v: string | string[]) => void;
  formId: string;
}) {
  const id = `${formId}-${field.name}`;
  const errorId = `${id}-error`;
  const common = {
    id,
    name: field.name,
    required: field.required,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
  } as const;

  let control: React.ReactNode;
  if (field.type === "chips") {
    const selected = Array.isArray(value) ? value : [];
    control = (
      <fieldset aria-describedby={error ? errorId : undefined}>
        <legend className="mb-3 text-sm font-medium text-muted">{field.label}</legend>
        <div className="flex flex-wrap gap-2">
          {field.options?.map((opt) => {
            const checked = selected.includes(opt);
            return (
              <label key={opt} className="cursor-pointer">
                <input
                  type="checkbox"
                  className="peer sr-only"
                  checked={checked}
                  onChange={() => onChange(checked ? selected.filter((s) => s !== opt) : [...selected, opt])}
                />
                <span className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm transition-colors peer-checked:border-forest peer-checked:bg-forest peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent hover:border-forest/50">
                  {checked && <span aria-hidden className="size-1.5 rounded-full bg-accent-soft" />}
                  {opt}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
    );
  } else {
    let input: React.ReactNode;
    const v = typeof value === "string" ? value : "";
    if (field.type === "textarea") {
      input = (
        <textarea
          {...common}
          rows={field.name === "message" ? 3 : 2}
          maxLength={field.maxLength}
          placeholder={field.placeholder}
          value={v}
          onChange={(e) => onChange(e.target.value)}
          className={cn(inputClass, "resize-y")}
        />
      );
    } else if (field.type === "select") {
      input = (
        <div className="relative">
          <select {...common} value={v} onChange={(e) => onChange(e.target.value)} className={cn(inputClass, "appearance-none pr-8", !v && "text-muted/70")}>
            <option value="">Choose…</option>
            {field.options?.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
          <svg aria-hidden viewBox="0 0 16 16" className="pointer-events-none absolute top-1/2 right-1 size-3.5 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="m3 6 5 5 5-5" />
          </svg>
        </div>
      );
    } else {
      input = (
        <input
          {...common}
          type={field.type}
          inputMode={field.type === "number" ? "numeric" : undefined}
          min={field.type === "number" ? 0 : undefined}
          maxLength={field.maxLength}
          placeholder={field.placeholder}
          autoComplete={
            field.name === "name" ? "name" : field.name === "email" ? "email" : field.name === "phone" ? "tel" : field.name === "company" || field.name === "organisation" ? "organization" : undefined
          }
          value={v}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        />
      );
    }
    control = (
      <>
        <label htmlFor={id} className="block text-sm font-medium text-muted">
          {field.label}
          {field.required && <span className="text-accent"> *</span>}
        </label>
        {input}
      </>
    );
  }

  return (
    <div className={cn(field.span === 2 || field.type === "chips" || field.type === "textarea" ? "sm:col-span-2" : "")}>
      {control}
      {error && (
        <p id={errorId} className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function ContactForm({ initialType, service }: { initialType?: EnquiryTypeId; service?: string }) {
  const formId = useId().replace(/:/g, "");
  const formRef = useRef<HTMLFormElement>(null);
  const [type, setType] = useState<EnquiryTypeId>(initialType ?? "project");
  const [values, setValues] = useState<Values>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [formError, setFormError] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [summary, setSummary] = useState<{ label: string; value: string }[]>([]);
  const honeypot = useRef<HTMLInputElement>(null);

  const loadToken = () =>
    fetch("/api/contact", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { token?: string }) => setToken(d.token ?? null))
      .catch(() => setToken(null));

  useEffect(() => {
    loadToken();
  }, []);

  const current = enquiryTypes.find((t) => t.id === type)!;
  const extraFields = current.fields as readonly FormField[];

  const set = (name: string) => (v: string | string[]) => {
    setValues((prev) => ({ ...prev, [name]: v }));
    if (errors[name])
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
  };

  const focusFirstError = (errs: Record<string, string>) => {
    const first = Object.keys(errs)[0];
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus());
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const payload: Record<string, unknown> = { type };
    for (const f of fieldsFor(type)) if (values[f.name] !== undefined) payload[f.name] = values[f.name];

    const check = validateEnquiry(payload);
    if (!check.ok) {
      setErrors(check.errors);
      focusFirstError(check.errors);
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...payload,
          service,
          token,
          website: honeypot.current?.value ?? "",
          page: window.location.pathname + window.location.search,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; code?: string; errors?: Record<string, string> };
      if (res.ok && data.ok) {
        setSummary(check.enquiry.fields.map(({ label, value }) => ({ label, value })));
        setStatus("success");
        formRef.current?.scrollIntoView({ block: "start" });
        return;
      }
      setStatus("idle");
      if (data.code === "invalid" && data.errors) {
        setErrors(data.errors);
        focusFirstError(data.errors);
      } else if (data.code === "too_fast") {
        setFormError(contactPage.errorTooFast);
      } else if (data.code === "rate_limited") {
        setFormError(contactPage.errorRateLimited);
      } else if (data.code === "expired") {
        await loadToken();
        setFormError(contactPage.errorTooFast);
      } else {
        setFormError(contactPage.errorGeneric);
      }
    } catch {
      setStatus("idle");
      setFormError(contactPage.errorGeneric);
    }
  }

  const reset = () => {
    setValues({});
    setErrors({});
    setSummary([]);
    setStatus("idle");
    loadToken();
  };

  if (status === "success") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease }}
        className="dark-section rounded-[1.25rem] bg-ink p-7 text-paper md:p-10"
        role="status"
      >
        <span aria-hidden className="mb-8 grid size-14 place-items-center rounded-full bg-accent-soft text-ink">
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
        </span>
        <h2 className="display-md">{contactPage.successTitle}</h2>
        <p className="mt-6 max-w-lg text-lg text-paper/70">{contactPage.successBody}</p>
        <dl className="mt-10 divide-y divide-line-dark border-y border-line-dark text-sm">
          {summary.map((s) => (
            <div key={s.label} className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]">
              <dt className="text-paper/50">{s.label}</dt>
              <dd className="whitespace-pre-wrap">{s.value}</dd>
            </div>
          ))}
        </dl>
        <button type="button" onClick={reset} className="mt-10 text-sm underline underline-offset-4 hover:text-accent-soft">
          {contactPage.sendAnother}
        </button>
      </motion.div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-10" aria-describedby={formError ? `${formId}-form-error` : undefined}>
      {/* 1 · Enquiry type */}
      <fieldset>
        <legend className="eyebrow mb-4 flex items-center gap-3 text-muted">
          <span className="font-mono">01</span> {contactPage.typeLegend}
        </legend>
        <div className="flex flex-wrap gap-2">
          {enquiryTypes.map((t) => {
            const active = t.id === type;
            return (
              <label key={t.id} className="relative cursor-pointer">
                <input
                  type="radio"
                  name="type"
                  value={t.id}
                  checked={active}
                  onChange={() => setType(t.id)}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all duration-500 ease-[var(--ease-out-expo)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent",
                    active ? "border-forest bg-forest text-paper" : "border-line hover:border-forest/50",
                  )}
                >
                  <span aria-hidden className={cn("size-1.5 rounded-full transition-colors", active ? "bg-accent-soft" : "bg-line")} />
                  {t.label}
                </span>
              </label>
            );
          })}
        </div>
        <p className="mt-3 text-sm text-muted">{current.description}</p>
      </fieldset>

      {/* 2 · Type-specific details */}
      <fieldset>
        <legend className="eyebrow mb-5 flex items-center gap-3 text-muted">
          <span className="font-mono">02</span> {contactPage.detailsLegend}
        </legend>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={type}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.45, ease }}
            className="grid gap-x-8 gap-y-6 sm:grid-cols-2"
          >
            {extraFields.map((f) => (
              <Field key={f.name} field={f} value={values[f.name]} error={errors[f.name]} onChange={set(f.name)} formId={formId} />
            ))}
          </motion.div>
        </AnimatePresence>
      </fieldset>

      {/* 3 · Contact details */}
      <fieldset>
        <legend className="eyebrow mb-5 flex items-center gap-3 text-muted">
          <span className="font-mono">03</span> {contactPage.aboutYouLegend}
        </legend>
        <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {commonFields.map((f) => (
            <Field key={f.name} field={f} value={values[f.name]} error={errors[f.name]} onChange={set(f.name)} formId={formId} />
          ))}
        </div>
      </fieldset>

      {/* Honeypot: hidden from people, irresistible to bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <div className="flex flex-col gap-5 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-sm text-muted">
          {contactPage.privacyNote}{" "}
          <Link href="/privacy" className="underline underline-offset-4 hover:text-ink">
            {contactPage.privacyLink}
          </Link>
        </p>
        <Button type="submit" disabled={status === "sending"} variant="accent" aria-busy={status === "sending"}>
          {status === "sending" ? contactPage.sending : contactPage.submit}
        </Button>
      </div>

      <AnimatePresence>
        {formError && (
          <motion.p
            id={`${formId}-form-error`}
            role="alert"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-2xl border border-red-600/30 bg-red-50 p-5 text-sm text-red-800"
          >
            {formError}{" "}
            {formError === contactPage.errorGeneric && (
              <a href={`mailto:${site.email}`} className="font-medium underline">
                {site.email}
              </a>
            )}
          </motion.p>
        )}
      </AnimatePresence>
    </form>
  );
}
