/**
 * About page wording. The underground half of the page is our process:
 * the four roots live in src/content/ecosystem.ts (`stages`).
 */
export const about = {
  metaTitle: "About our technology company",
  metaDescription:
    "Brikkhyaa means tree in Assamese. Meet the Guwahati technology team behind software, AI, IT infrastructure and office solutions, and how we work: understand, design, engineer, evolve.",
  eyebrow: "About",
  title: "Rooted in innovation,",
  titleAccent: "grown with care.",
  story:
    "“Brikkhyaa” is inspired by brikkho, the Assamese word for tree. We blend cutting-edge intelligence with human-centred design to grow futures through connected digital and physical systems: strong, adaptable and built to last.",

  image: { src: "/images/about-portrait.jpg", alt: "A planning session around a table covered with charts and sticky notes" },
  imageBadge: { top: "Rooted", bottom: "Serving clients across India" },

  values: [
    { name: "People first", body: "Your business, culture and goals before any specification." },
    { name: "Built to last", body: "Strong, adaptable systems that grow without a rebuild." },
    { name: "Progress you can see", body: "Agile, transparent delivery at every step." },
    { name: "One partner", body: "One plan instead of a dozen vendors." },
  ],
  sectorsTitle: "Who we work with",
  sectorsIntro: "Public bodies, institutions and businesses across India, from first-time founders to government departments.",
  sectorsLink: "See what we build for each sector",
  expertiseLabel: "Expertise",

  roots: {
    eyebrow: "Underground · how we work",
    intro: "Four roots feed everything we grow. Select a root to follow it.",
    stepLabel: (n: number) => `Root ${String(n).padStart(2, "0")}`,
    prev: "Previous root",
    next: "Next root",
    keyboardHint: "Use the arrow keys to move between roots.",
  },
};
