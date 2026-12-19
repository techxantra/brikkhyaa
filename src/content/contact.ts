/**
 * Contact page wording and the enquiry form definition.
 * The form changes with the chosen enquiry type: each type lists its own
 * extra fields. The server validates submissions against this same list,
 * so adding or removing a field here is all that is needed.
 */

export type FieldType = "text" | "email" | "tel" | "number" | "textarea" | "select" | "chips" | "date";

export type FormField = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  options?: string[];
  /** Number of columns on wide screens (1 = half, 2 = full). */
  span?: 1 | 2;
  maxLength?: number;
};

export const enquiryTypes = [
  {
    id: "project",
    label: "A project",
    description: "Software, apps, AI, websites, marketing or WhatsApp.",
    fields: [
      {
        name: "services",
        label: "What do you need?",
        type: "chips",
        options: ["Website", "Web / mobile app", "Custom software / ERP", "AI & automation", "Data & dashboards", "WhatsApp Business", "Digital marketing", "Branding & design", "IoT", "Training platform", "Not sure yet"],
        span: 2,
      },
      { name: "budget", label: "Budget range", type: "select", options: ["Under ₹2 lakh", "₹2–5 lakh", "₹5–15 lakh", "₹15 lakh +", "Not decided"], span: 1 },
      { name: "timeline", label: "Ideal timeline", type: "select", options: ["As soon as possible", "1–3 months", "3–6 months", "Just exploring"], span: 1 },
    ],
  },
  {
    id: "enterprise",
    label: "Enterprise IT",
    description: "Networks, CCTV, security, cloud or ongoing IT support.",
    fields: [
      { name: "organisation", label: "Organisation", type: "text", required: true, span: 1, maxLength: 120 },
      { name: "teamSize", label: "Team size", type: "select", options: ["1–20", "21–100", "101–500", "500 +"], span: 1 },
      {
        name: "areas",
        label: "Areas of interest",
        type: "chips",
        options: ["Networking", "Wi-Fi", "Cybersecurity", "CCTV & access control", "Cloud & DevOps", "Identity & access", "Hybrid work", "Managed support / AMC", "IT audit"],
        span: 2,
      },
      { name: "sites", label: "Number of locations", type: "number", placeholder: "1", span: 1 },
      { name: "currentSetup", label: "Current setup (optional)", type: "text", placeholder: "e.g. 40 laptops, one server room", span: 1, maxLength: 200 },
    ],
  },
  {
    id: "hardware",
    label: "Hardware procurement",
    description: "Laptops, servers, printers, networking gear, in bulk or one-off.",
    fields: [
      { name: "organisation", label: "Organisation", type: "text", span: 1, maxLength: 120 },
      { name: "gstin", label: "GSTIN (optional)", type: "text", span: 1, maxLength: 20 },
      {
        name: "items",
        label: "Items and quantities",
        type: "textarea",
        required: true,
        placeholder: "e.g. 25 × business laptops (i5, 16 GB), 2 × 24-port switches",
        span: 2,
        maxLength: 2000,
      },
      { name: "deliveryCity", label: "Delivery city", type: "text", required: true, span: 1, maxLength: 80 },
      { name: "neededBy", label: "Needed by", type: "date", span: 1 },
      { name: "installation", label: "Installation needed?", type: "select", options: ["Yes", "No", "Not sure"], span: 1 },
    ],
  },
  {
    id: "workspace",
    label: "Office & workspace",
    description: "New office, fit-out, meeting rooms, classrooms and supplies.",
    fields: [
      { name: "city", label: "City", type: "text", required: true, span: 1, maxLength: 80 },
      { name: "area", label: "Area (sq ft)", type: "number", span: 1 },
      { name: "seats", label: "Workstations", type: "number", span: 1 },
      { name: "stage", label: "Stage", type: "select", options: ["Empty space", "Renovating", "Upgrading furniture", "Meeting rooms only", "Classrooms or labs", "Equipment & supplies"], span: 1 },
    ],
  },
  {
    id: "other",
    label: "Something else",
    description: "Partnerships, careers, press or a simple question.",
    fields: [
      { name: "topic", label: "Topic", type: "select", options: ["General question", "Partnership", "Careers", "Press", "Support for an existing project"], span: 2 },
    ],
  },
] as const satisfies readonly { id: string; label: string; description: string; fields: readonly FormField[] }[];

export type EnquiryTypeId = (typeof enquiryTypes)[number]["id"];

/** Fields every enquiry type shares. */
export const commonFields: FormField[] = [
  { name: "name", label: "Your name", type: "text", required: true, span: 1, maxLength: 100 },
  { name: "email", label: "Email", type: "email", required: true, span: 1, maxLength: 160 },
  { name: "phone", label: "Phone (optional)", type: "tel", span: 1, maxLength: 30 },
  { name: "company", label: "Company (optional)", type: "text", span: 1, maxLength: 120 },
  { name: "message", label: "Tell us a little more", type: "textarea", required: true, span: 2, maxLength: 5000, placeholder: "What are you trying to achieve? Anything we should know?" },
];

export const contactPage = {
  eyebrow: "Contact",
  title: "Tell us what",
  titleAccent: "you’re growing.",
  intro: "Pick the kind of enquiry and we’ll ask only what matters. A real person replies within one working day.",
  metaTitle: "Contact us for a quote",
  metaDescription:
    "Get a quote for software, apps, AI, websites, digital marketing, WhatsApp Business, IT hardware, networks, CCTV or a new office. Call, WhatsApp or send an enquiry.",
  typeLegend: "What’s this about?",
  detailsLegend: "The details",
  aboutYouLegend: "About you",
  submit: "Send enquiry",
  sending: "Sending…",
  successTitle: "Thank you, it’s with us.",
  successBody: "We’ve received your enquiry and will reply within one working day. A copy of the details is below for your records.",
  sendAnother: "Send another enquiry",
  errorGeneric: "Something went wrong sending your enquiry. Please try again, or email us directly.",
  errorTooFast: "That was quick! Please take a moment to check your details and send again.",
  errorRateLimited: "You’ve sent several enquiries in a short time. Please wait a few minutes and try again.",
  privacyNote: "We use your details only to reply to this enquiry.",
  privacyLink: "Privacy notice",
  directTitle: "Prefer to talk?",
  showNumber: "Show number",
  call: "Call",
  whatsapp: "WhatsApp",
  emailLabel: "Email",
  visitLabel: "Visit",
  hoursLabel: "Hours",
  openMap: "Open in Maps",
  /** Pre-filled WhatsApp message. */
  whatsappGreeting: "Hello Brikkhyaa, I’d like to discuss a project.",
};

/** Spam limits used by the contact API. */
export const spamRules = {
  /** Reject forms submitted faster than this after the form loaded. */
  minFillSeconds: 3,
  /** Forms older than this must be reloaded. */
  maxFormAgeHours: 24,
  /** At most this many enquiries per visitor… */
  rateLimitCount: 5,
  /** …within this window. */
  rateLimitWindowMinutes: 10,
};
