/**
 * Services ("the branches"). Each entry gets its own page at /services/<slug>,
 * its own search description, share image and structured data.
 * `enquiry` decides which contact-form type is pre-selected from that page.
 */
import type { EnquiryTypeId } from "./contact";
import type { CapabilityId } from "./ecosystem";

export type ServiceGroup = "digital" | "infrastructure" | "workspace";

export type Service = {
  slug: string;
  number: string;
  title: string;
  group: ServiceGroup;
  /** The branch (capability) this service grows on. */
  capability: CapabilityId;
  short: string;
  intro: string;
  outcomes: string[];
  deliverables: string[];
  enquiry: EnquiryTypeId;
  featured?: boolean;
};

export const serviceGroups: Record<ServiceGroup, { label: string; blurb: string }> = {
  digital: {
    label: "Digital & Intelligence",
    blurb: "Software, AI and the experiences people actually touch.",
  },
  infrastructure: {
    label: "Infrastructure & Security",
    blurb: "The hardware, networks and cloud that keep everything standing.",
  },
  workspace: {
    label: "Workspace & Growth",
    blurb: "Places, people and practices that let teams do their best work.",
  },
};

export const services: Service[] = [
  {
    slug: "ai-llm-data",
    number: "01",
    title: "AI, LLM & Data Solutions",
    group: "digital",
    capability: "ai",
    featured: true,
    short: "AI agents, generative tools and model deployments that turn data into smart decisions.",
    intro:
      "We treat AI as a capability, not a feature. From private language-model deployments to data pipelines and workflow agents, we build systems that answer real questions with your own data, securely, and with people kept in the loop.",
    outcomes: [
      "Private LLM assistants grounded in your documents",
      "Automated workflows that cut repetitive work",
      "Dashboards and pipelines that make data trustworthy",
    ],
    deliverables: ["Use-case discovery", "RAG & agent development", "Data engineering", "Model hosting & monitoring", "Team training"],
    enquiry: "project",
  },
  {
    slug: "custom-software-saas",
    number: "02",
    title: "Custom Software & SaaS Platforms",
    group: "digital",
    capability: "software",
    featured: true,
    short: "From CRMs to automation tools, designed to solve real problems, not add to them.",
    intro:
      "Off-the-shelf software rarely fits the way your organisation actually works. We design and engineer web platforms, internal tools and SaaS products around your process, then keep them healthy after launch.",
    outcomes: ["Software shaped around your workflow", "Fewer spreadsheets and manual hand-offs", "A product you own and can extend"],
    deliverables: ["Product discovery", "UX & interface design", "Web & mobile engineering", "APIs & integrations", "Maintenance plans"],
    enquiry: "project",
  },
  {
    slug: "web-design-ux",
    number: "03",
    title: "Web Design & User Experience",
    group: "digital",
    capability: "ux",
    featured: true,
    short: "Websites and platforms that look considered, feel intuitive and convert with purpose.",
    intro:
      "Your website is often the first branch people reach for. We research, write, design and build fast, accessible sites that explain what you do clearly and make the next step obvious.",
    outcomes: ["A site that explains you in seconds", "Measurably better enquiries", "Accessible, fast and search-friendly"],
    deliverables: ["Brand & content strategy", "UX research", "Interface design", "Next.js development", "SEO foundations"],
    enquiry: "project",
  },
  {
    slug: "it-hardware-infrastructure",
    number: "04",
    title: "IT Hardware & Infrastructure",
    group: "infrastructure",
    capability: "hardware",
    featured: true,
    short: "Enterprise-grade systems, servers and peripherals custom-fit to your operational needs.",
    intro:
      "We specify, source, install and support the physical layer (laptops and desktops, servers, storage, printers and peripherals) so every seat in your organisation is ready on day one and stays that way.",
    outcomes: ["Right-sized hardware, no over-buying", "One partner from quote to installation", "Warranty and lifecycle tracking"],
    deliverables: ["Requirement audit", "Vendor-neutral sourcing", "Bulk procurement", "Installation & imaging", "AMC & support"],
    enquiry: "hardware",
  },
  {
    slug: "networking-cybersecurity",
    number: "05",
    title: "Networking & Cybersecurity",
    group: "infrastructure",
    capability: "networks",
    featured: true,
    short: "Secure, high-performance networks that give you speed and peace of mind.",
    intro:
      "Fast, well-documented networks with security designed in from the start: structured cabling, Wi-Fi, firewalls, access control and monitoring that small teams can actually run.",
    outcomes: ["Reliable coverage across every floor", "Threats stopped at the edge", "Clear documentation you own"],
    deliverables: ["Site survey", "Structured cabling", "Wi-Fi & switching", "Firewall & VPN", "Security audits"],
    enquiry: "enterprise",
  },
  {
    slug: "office-workspace",
    number: "06",
    title: "Office Furniture & Workspace Innovation",
    group: "workspace",
    capability: "hardware",
    featured: true,
    short: "Ergonomic, tech-integrated environments that improve comfort, collaboration and creativity.",
    intro:
      "We plan and fit out offices where furniture, power, connectivity and AV are designed together, so meeting rooms just work and every desk is comfortable for a full day.",
    outcomes: ["Comfortable, ergonomic seating", "Meeting rooms that work first time", "Tidy power and cable management"],
    deliverables: ["Space planning", "Ergonomic furniture", "AV & conferencing", "Cable management", "Turnkey fit-out"],
    enquiry: "workspace",
  },
  {
    slug: "hybrid-work",
    number: "07",
    title: "Hybrid Work Solutions",
    group: "workspace",
    capability: "enterprise",
    short: "Tools and infrastructure that close the gap between remote and in-office work.",
    intro:
      "Hybrid works when people in the room and people on the call have the same experience. We combine collaboration tools, secure remote access and room technology to make that happen.",
    outcomes: ["Equal experience for remote staff", "Secure access from anywhere", "Simple, supported tooling"],
    deliverables: ["Collaboration suite setup", "Remote access & VPN", "Device management", "Meeting-room kits"],
    enquiry: "enterprise",
  },
  {
    slug: "consulting-integration",
    number: "08",
    title: "Consulting & System Integration",
    group: "workspace",
    capability: "enterprise",
    short: "Digital strategies aligned with your business goals, integrated end to end.",
    intro:
      "When systems multiply, value leaks between them. We map your tools and processes, recommend what to keep, replace or connect, and then do the integration work ourselves.",
    outcomes: ["A clear technology roadmap", "Systems that share data", "Fewer licences, lower cost"],
    deliverables: ["Technology audit", "Roadmapping", "Integration engineering", "Vendor management"],
    enquiry: "enterprise",
  },
  {
    slug: "cloud-devops",
    number: "09",
    title: "Cloud Infrastructure & DevOps",
    group: "infrastructure",
    capability: "software",
    short: "Build, deploy and scale with cloud-native frameworks and continuous delivery.",
    intro:
      "We design cloud environments that are secure by default and affordable to run, then automate how software gets built, tested and released.",
    outcomes: ["Predictable cloud bills", "Faster, safer releases", "Backups and recovery you’ve tested"],
    deliverables: ["Cloud architecture", "Migration", "CI/CD pipelines", "Monitoring & alerting", "Cost optimisation"],
    enquiry: "enterprise",
  },
  {
    slug: "iot-edge",
    number: "10",
    title: "Smart IoT & Edge Computing",
    group: "infrastructure",
    capability: "software",
    short: "Connected environments, from smart factories to responsive retail spaces.",
    intro:
      "Sensors, gateways and edge devices that collect the data you need where it happens, with dashboards and alerts that turn it into action.",
    outcomes: ["Real-time visibility on site", "Less downtime through early alerts", "Data you can build on"],
    deliverables: ["Sensor selection", "Gateway & edge setup", "Dashboards", "Alerting & automation"],
    enquiry: "project",
  },
  {
    slug: "digital-twin",
    number: "11",
    title: "Digital Twin & Simulation",
    group: "digital",
    capability: "ai",
    short: "Model your operations virtually to unlock real-world performance and insight.",
    intro:
      "A digital twin lets you test changes before you make them. We model buildings, lines and processes so you can see bottlenecks, plan capacity and try ideas safely.",
    outcomes: ["Decisions tested before they cost money", "Visible bottlenecks", "Better capacity planning"],
    deliverables: ["Process modelling", "3D & data visualisation", "Simulation", "Live data integration"],
    enquiry: "project",
  },
  {
    slug: "learning-training",
    number: "12",
    title: "Learning & Training Systems",
    group: "workspace",
    capability: "ux",
    short: "AI-powered learning platforms, VR modules and immersive training tools.",
    intro:
      "Training that people finish. We build learning platforms and immersive modules that adapt to each learner and report on what is actually being learned.",
    outcomes: ["Higher course completion", "Consistent onboarding", "Clear progress reporting"],
    deliverables: ["LMS setup", "Course design", "VR & simulation modules", "AI tutoring"],
    enquiry: "project",
  },
  {
    slug: "identity-biometric-security",
    number: "13",
    title: "Digital Identity & Biometric Security",
    group: "infrastructure",
    capability: "networks",
    short: "Modern authentication that protects people and secures every entry point.",
    intro:
      "From single sign-on to biometric attendance and door access, we make it simple for the right people to get in and hard for everyone else.",
    outcomes: ["One login for every tool", "Accurate attendance records", "Audit-ready access logs"],
    deliverables: ["SSO & MFA", "Biometric attendance", "Access control", "Identity governance"],
    enquiry: "enterprise",
  },
  {
    slug: "green-it",
    number: "14",
    title: "Sustainability Tech & Green IT",
    group: "workspace",
    capability: "hardware",
    short: "Data-driven solutions that reduce carbon footprints and improve ESG metrics.",
    intro:
      "A tree only grows well in healthy soil. We help you measure energy use, extend hardware life, recycle responsibly and report progress honestly.",
    outcomes: ["Lower energy use", "Longer hardware life", "Credible ESG reporting"],
    deliverables: ["Energy monitoring", "Lifecycle planning", "E-waste recycling", "ESG dashboards"],
    enquiry: "hardware",
  },
];

export function getService(slug: string) {
  return services.find((s) => s.slug === slug);
}

export const featuredServices = services.filter((s) => s.featured);

/** Services growing on one branch, in catalogue order. */
export function servicesOn(capability: CapabilityId) {
  return services.filter((s) => s.capability === capability);
}

export const servicesPage = {
  eyebrow: "Services",
  title: "14 capabilities.",
  titleAccent: "One connected technology partner.",
  intro:
    "From software and intelligent infrastructure to digital experiences and hardware, our capabilities work together to deliver complete technology solutions.",
  metaTitle: "Services",
  metaDescription:
    "AI and data, custom software, web design, IT hardware, networking and security, cloud, IoT, workspace fit-out and more, delivered as one connected system by Brikkhyaa Technologies.",
  detailCta: "Discuss this service",
  deliverablesLabel: "What’s included",
  outcomesLabel: "What changes for you",
  explorerHint: "Explore the branches to discover our services. Select any capability to view its details.",
  explore: "View service",
  listLabel: "All fourteen",
  treeView: "Tree",
  listView: "List",
  viewLabel: "View",
  branchFilter: "Branches",
  allBranches: "All",
  discuss: "Contact us",
  fruitsLabel: "Outcomes",
  discoveredCount: (n: number, total: number) => `${n} of ${total} services discovered`,
  serviceLabel: (n: string) => `Service ${n}`,
  branchLabel: "Branch",
  overviewLabel: "Overview",
  capabilitiesLabel: "Capabilities",
  routeLabel: "How we deliver",
  sameBranch: "Also on this branch",
  prev: "Previous",
  next: "Next",
  allServices: "All services",
  backToServices: "Back to services",
};
