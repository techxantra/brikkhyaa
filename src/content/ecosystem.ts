/**
 * The living technology ecosystem: the tree every page is built around.
 *
 *  - Roots    → how we work (About)
 *  - Trunk    → our engineering foundation
 *  - Branches → capabilities (six)
 *  - Leaves   → individual services (each service names its branch in services.ts)
 *  - Fruits   → outcomes; a leaf bears fruit once a visitor has discovered it
 *
 * Wording only. Geometry lives in src/lib/tree.ts.
 */
export const capabilityIds = ["ux", "ai", "software", "networks", "hardware", "enterprise"] as const;
export type CapabilityId = (typeof capabilityIds)[number];

export type Capability = {
  id: CapabilityId;
  /** Short label, used on the tree and in the builder. */
  label: string;
  /** One sentence about the branch. */
  blurb: string;
};

/** Left-to-right order on the tree. */
export const capabilities: Capability[] = [
  {
    id: "ux",
    label: "UX Design",
    blurb: "Websites, brands, marketing and learning experiences people understand at first touch.",
  },
  {
    id: "ai",
    label: "AI",
    blurb: "Chatbots, WhatsApp automation, document AI and analytics that turn information into decisions.",
  },
  {
    id: "software",
    label: "Software",
    blurb: "Custom platforms, cloud delivery and connected devices, engineered around how you work.",
  },
  {
    id: "networks",
    label: "Networks",
    blurb: "Fast, secure networks, CCTV and access control that protect every entry point.",
  },
  {
    id: "hardware",
    label: "Hardware",
    blurb: "Devices, servers, offices and supplies, specified, sourced, installed and supported.",
  },
  {
    id: "enterprise",
    label: "Enterprise IT",
    blurb: "Strategy, integration and hybrid work that tie every system into one.",
  },
];

export function getCapability(id: string) {
  return capabilities.find((c) => c.id === id);
}

/** About page: the four roots. `tag` is the older, botanical name of each step. */
export const stages = [
  {
    id: "understand",
    name: "Understand",
    tag: "Root discovery",
    body: "Your business, culture and goals first. Real needs, not just specs.",
    detail: "We sit with the people who will use what we build, map how work actually flows today, and agree on what success looks like before anything is designed.",
  },
  {
    id: "design",
    name: "Design",
    tag: "Branch design",
    body: "Connected, flexible systems designed to grow with you.",
    detail: "Interfaces, architecture, networks and spaces are designed together, so every part connects to the others and can grow without a rebuild.",
  },
  {
    id: "engineer",
    name: "Engineer",
    tag: "Growth implementation",
    body: "Delivered with agility and transparency; progress you can see.",
    detail: "We build in short, visible steps: working software, installed hardware and tested networks you can see and try along the way, not only at the end.",
  },
  {
    id: "evolve",
    name: "Evolve",
    tag: "Canopy support",
    body: "We monitor, improve and evolve everything after launch.",
    detail: "After launch we stay: monitoring, support, improvements and new branches as your organisation grows.",
  },
] as const;

export type StageId = (typeof stages)[number]["id"];

/**
 * Hidden facts. One is tucked into each scene; finding them all earns a badge.
 * Only facts that are true of the company and this site.
 */
export const facts = [
  { id: "name", where: "About: beside the story", text: "“Brikkhyaa” is inspired by brikkho, the Assamese word for tree. This whole site grows from that one idea." },
  { id: "canopy", where: "Services: high in the canopy", text: "Every leaf on this tree shares one root system: one partner and one plan instead of a dozen vendors." },
  { id: "roots", where: "About: deep in the soil", text: "Brikkhyaa Technologies was founded in 2024. Every service on this site grows from the same four roots." },
  { id: "logo", where: "Services: on every service page", text: "The check in our logo runs from the core to the bark at 45°, parallel to the sprout cut at the top of the stem." },
  { id: "phone", where: "Contact: beside the phone", text: "Our phone number is never written in this page’s code. It is scrambled on the server and only decoded when you ask for it." },
] as const;

export type FactId = (typeof facts)[number]["id"];

export const discoveryCopy = {
  chip: "Discovery",
  journalTitle: "Field journal",
  journalIntro: "Optional: notes on what you have found while exploring. Saved only in this browser.",
  progress: "Ecosystem explored",
  services: "Services discovered",
  branches: "Branches explored",
  stages: "Roots explored",
  facts: "Hidden facts",
  badges: "Marks",
  locked: "Not yet found",
  factHidden: (where: string) => `Hidden · ${where}`,
  seedLabel: "Hidden fact",
  factFound: "Hidden fact",
  quietOn: "Hide discovery hints",
  quietOff: "Show discovery hints",
  reset: "Reset journal",
  resetConfirm: "Clear your progress?",
  close: "Close",
  unlocked: "Mark earned",
};

export type DiscoveryProgress = {
  services: number;
  branches: number;
  stages: number;
  facts: number;
  explored: boolean;
};

/** Marks (badges). Quiet, botanical, earned by exploring, never by speed. */
export const badges: { id: string; name: string; body: string; earned: (p: DiscoveryProgress) => boolean }[] = [
  { id: "sprout", name: "Sprout", body: "Stepped into the ecosystem.", earned: (p) => p.explored || p.branches > 0 || p.services > 0 },
  { id: "cartographer", name: "Cartographer", body: "Explored all six branches.", earned: (p) => p.branches >= 6 },
  { id: "canopy-walker", name: "Canopy walker", body: "Discovered seven services.", earned: (p) => p.services >= 7 },
  { id: "full-canopy", name: "Full canopy", body: "Discovered all fourteen services.", earned: (p) => p.services >= 14 },
  { id: "root-reader", name: "Root reader", body: "Followed all four roots.", earned: (p) => p.stages >= 4 },
  { id: "seed-keeper", name: "Seed keeper", body: "Found every hidden fact.", earned: (p) => p.facts >= facts.length },
];
