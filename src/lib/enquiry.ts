/**
 * Enquiry validation shared by the contact form and the API route.
 * Validates against the field list in src/content/contact.ts.
 */
import { commonFields, enquiryTypes, type EnquiryTypeId, type FormField } from "@/content/contact";

export type EnquiryValues = Record<string, string | string[]>;

export type Enquiry = {
  type: EnquiryTypeId;
  typeLabel: string;
  /** Ordered label/value pairs, ready for email, Slack or a CRM. */
  fields: { name: string; label: string; value: string }[];
  name: string;
  email: string;
  service?: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function getEnquiryType(id: unknown) {
  return enquiryTypes.find((t) => t.id === id);
}

export function fieldsFor(typeId: EnquiryTypeId): FormField[] {
  const type = getEnquiryType(typeId);
  return [...(type?.fields ?? []), ...commonFields] as FormField[];
}

function clean(v: unknown, max = 5000) {
  return typeof v === "string" ? v.replace(/\u0000/g, "").trim().slice(0, max) : "";
}

export function validateEnquiry(input: Record<string, unknown>):
  | { ok: true; enquiry: Enquiry }
  | { ok: false; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const type = getEnquiryType(input.type);
  if (!type) return { ok: false, errors: { type: "Please choose what your enquiry is about." } };

  const out: Enquiry["fields"] = [];
  for (const field of fieldsFor(type.id)) {
    const raw = input[field.name];
    let value = "";

    if (field.type === "chips") {
      const list = Array.isArray(raw) ? raw : [];
      const allowed = list.filter((x): x is string => typeof x === "string" && !!field.options?.includes(x));
      value = allowed.join(", ");
    } else if (field.type === "select") {
      const v = clean(raw, 200);
      value = v && field.options?.includes(v) ? v : "";
    } else if (field.type === "number") {
      const v = clean(raw, 12);
      if (v && !/^\d+$/.test(v)) errors[field.name] = "Please enter a whole number.";
      value = v;
    } else if (field.type === "date") {
      const v = clean(raw, 10);
      if (v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) errors[field.name] = "Please choose a valid date.";
      value = v;
    } else {
      value = clean(raw, field.maxLength ?? 500);
    }

    if (field.type === "email" && value && !EMAIL_RE.test(value)) errors[field.name] = "Please enter a valid email address.";
    if (field.type === "tel" && value && !/^[+\d][\d\s()-]{5,}$/.test(value)) errors[field.name] = "Please enter a valid phone number.";
    if (field.required && !value) errors[field.name] = `Please fill in “${field.label.replace(/\s*\(optional\)/i, "")}”.`;

    if (value) out.push({ name: field.name, label: field.label.replace(/\s*\(optional\)/i, ""), value });
  }

  if (Object.keys(errors).length) return { ok: false, errors };

  const get = (n: string) => out.find((f) => f.name === n)?.value ?? "";
  const service = clean(input.service, 80) || undefined;
  return {
    ok: true,
    enquiry: { type: type.id, typeLabel: type.label, fields: out, name: get("name"), email: get("email"), service },
  };
}
