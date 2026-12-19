/** Home page wording. The home page is a single screen. */
export const home = {
  metaTitle: "Brikkhyaa Technologies | Growing futures, building intelligence",
  metaDescription:
    "Brikkhyaa Technologies connects people, machines and workspaces: AI and data, custom software, IT hardware, networks and smart offices, designed as one living system. Based in Guwahati, Assam.",

  hero: {
    eyebrow: "Technology engineering · Across India",
    lines: ["Intelligence that", "connects people,"],
    accent: "machines & workspaces.",
    intro:
      "We design and build the systems organisations grow on: software and AI, networks and hardware, and the spaces where people work. One technology partner, from design to deployment.",
    industriesLabel: "Working with",
    industries: ["Government", "Education", "Healthcare", "Banking", "Enterprise", "Retail", "Startups", "Hospitality"],
  },

  /** "Grow the ecosystem": the optional game played on the home page rings. */
  game: {
    play: "Play: Grow the ecosystem",
    playHint: "30 seconds. Discover what connects.",
    howTo: "Tap the light to connect a capability and grow a ring. Stop faults before they reach the core.",
    countdown: ["Grow!", "1", "2", "3"],
    time: "Time",
    rings: "Rings",
    score: "Score",
    quit: "Quit",
    /** Each drop of light carries one capability; the results show which were connected. */
    labels: ["Software", "AI", "UX Design", "Networks", "Hardware", "Enterprise IT"],
    light: (label: string, points: number) => `${label} connected +${points}`,
    sun: (points: number) => `Sunlight +${points}`,
    squash: (points: number) => `Fault fixed +${points}`,
    bite: "A fault reached the core",
    resultTitle: (rings: number) => `Your ecosystem grew ${rings} ${rings === 1 ? "ring" : "rings"}.`,
    /** Rank by rings at the end: [minimum rings, title]. */
    ranks: [
      [0, "Seedling"],
      [7, "Sapling"],
      [12, "Young tree"],
      [17, "Mighty trunk"],
      [21, "Ancient Brikkhyaa"],
    ] as [number, string][],
    caught: "light caught",
    squashed: "faults fixed",
    best: "Best score",
    newBest: "New best score!",
    again: "Play again",
    connectedTitle: (n: number, total: number) => `You connected ${n} of ${total} capabilities`,
    connectedNone: "Catch the light next time to connect our capabilities.",
    real: { label: "Start a project", href: "/contact" },
    explore: { label: "Explore services", href: "/services" },
    close: "Close",
  },

  stats: [
    { value: "100+", label: "clients served" },
    { value: "14", label: "connected services" },
    { value: "1", label: "partner to call" },
  ],
};
