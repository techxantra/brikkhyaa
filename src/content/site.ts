/**
 * Company details used across the whole site (header, footer, contact page,
 * search-engine data, share images). Edit values here; no layout changes needed.
 */
export const site = {
  name: "Brikkhyaa",
  legalName: "Brikkhyaa Technologies",
  url: "https://brikkhyaa.com",
  tagline: "Growing futures, building intelligence",
  description:
    "Software, apps, AI, websites, digital marketing, IT hardware, networks, CCTV and office setup from one technology partner in Guwahati, serving clients across India.",
  keywords: [
    "Brikkhyaa",
    "Brikkhyaa Technologies",
    "IT company in Guwahati",
    "software company in Guwahati",
    "IT solutions Assam",
    "custom software development",
    "ERP software",
    "mobile app development",
    "website design Guwahati",
    "AI chatbot development",
    "WhatsApp Business API",
    "digital marketing agency Guwahati",
    "SEO services",
    "IT hardware supplier",
    "laptops and servers",
    "networking and Wi-Fi",
    "CCTV installation",
    "biometric attendance",
    "office setup",
    "video conferencing",
    "smart classrooms",
    "Northeast India",
  ],
  /** Meaning of the name, used in the About story and the logo note. */
  nameMeaning: "“Brikkhyaa” is inspired by brikkho, the Assamese word for tree.",
  foundingYear: 2024,

  email: "brikkhyaa@gmail.com",

  /**
   * Phone / WhatsApp number. It never appears as plain text in the page code:
   * it is scrambled on the server and only decoded after a visitor clicks
   * “Show number”. Use international format.
   */
  phone: "+91 70023 35413",
  /** WhatsApp number in digits only (country code first). Leave "" to use `phone`. */
  whatsapp: "",

  address: {
    street: "SJ Road, Chatribari",
    locality: "Guwahati",
    region: "Assam",
    postalCode: "781008",
    country: "IN",
    countryName: "India",
  },
  geo: { latitude: 26.1792, longitude: 91.7458 },
  mapUrl: "https://maps.google.com/?q=SJ+Road+Chatribari+Guwahati+781008",

  hours: [
    { days: "Monday – Friday", time: "9:00 – 18:00", schema: { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "18:00" } },
    { days: "Saturday", time: "9:00 – 16:00", schema: { days: ["Saturday"], opens: "09:00", closes: "16:00" } },
    { days: "Sunday", time: "Closed", schema: null },
  ],

  /** Used by the live clock in the header and footer. */
  timezone: "Asia/Kolkata",
  timezoneLabel: "IST",
  city: "Guwahati",

  /** Public profiles. Empty entries are hidden. */
  social: [
    { label: "LinkedIn", href: "" },
    { label: "Instagram", href: "" },
    { label: "X", href: "" },
    { label: "GitHub", href: "https://github.com/techxantra" },
  ],

  areaServed: ["India", "Northeast India", "Assam"],
} as const;

export type Site = typeof site;

export const fullAddress = `${site.address.street}, ${site.address.locality}, ${site.address.region} ${site.address.postalCode}`;
