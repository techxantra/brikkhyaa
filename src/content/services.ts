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
    short: "AI assistants and chatbots, document automation, computer vision and dashboards that turn your data into decisions.",
    intro:
      "We treat AI as engineering, not spectacle. We build assistants that answer from your own documents in English, Hindi or Assamese, automation that reads invoices, forms and paper archives, computer vision for attendance, footfall and safety, and dashboards and forecasts that turn operational data into decisions, with a person approving wherever it matters.",
    outcomes: [
      "Private LLM assistants grounded in your documents",
      "Automated workflows that cut repetitive work",
      "Dashboards and pipelines that make data trustworthy",
    ],
    deliverables: ["AI opportunity assessment", "Chatbots & knowledge assistants", "Document AI & OCR", "Computer vision", "Dashboards & forecasting", "Integration & monitoring"],
    enquiry: "project",
  },
  {
    slug: "custom-software-saas",
    number: "02",
    title: "Custom Software, ERP & App Development",
    group: "digital",
    capability: "software",
    featured: true,
    short: "ERP, portals, management systems and web and mobile apps, built around how you work and supported after launch.",
    intro:
      "Off-the-shelf software rarely fits the way your organisation actually works. We design and build ERP modules, school, hospital and business management systems, portals, SaaS products and Android and iOS apps around your processes, test them properly, and keep them healthy after launch.",
    outcomes: ["Software shaped around your workflow", "Fewer spreadsheets and manual hand-offs", "A product you own and can extend"],
    deliverables: ["Requirements & architecture", "ERP & enterprise modules", "Web, Android & iOS apps", "APIs & integrations", "Testing & quality assurance", "Maintenance contracts (AMC)"],
    enquiry: "project",
  },
  {
    slug: "web-design-ux",
    number: "03",
    title: "Web Design, Branding & UX",
    group: "digital",
    capability: "ux",
    featured: true,
    short: "Websites, brand identities and interfaces people find easy, accessible from the first wireframe.",
    intro:
      "Your website is often the first branch people reach for. We research, design and build fast, accessible websites, brand identities, product interfaces and design systems, to WCAG 2.2 and GIGW from the first wireframe, so people understand what you do and the next step is obvious.",
    outcomes: ["A site that explains you in seconds", "Measurably better enquiries", "Accessible, fast and search-friendly"],
    deliverables: ["UX research & prototypes", "UI & product design", "Brand identity & guidelines", "Design systems", "Website development", "Accessibility (WCAG 2.2, GIGW)"],
    enquiry: "project",
  },
  {
    slug: "it-hardware-infrastructure",
    number: "04",
    title: "IT Hardware & Infrastructure",
    group: "infrastructure",
    capability: "hardware",
    featured: true,
    short: "Laptops, desktops, workstations, servers, storage and printers, specified by role and supported for life.",
    intro:
      "We specify, source, install and support the physical layer: laptops, desktops and workstations, servers, storage and backup, printers, scanners and peripherals. From a single workstation to a multi-site rollout, every seat is ready on day one and stays that way.",
    outcomes: ["Right-sized hardware, no over-buying", "One partner from quote to installation", "Warranty and lifecycle tracking"],
    deliverables: ["Specification & bill of materials", "Computers & workstations", "Servers, storage & backup", "Printers & peripherals", "Bulk & institutional procurement", "Installation, imaging & AMC"],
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
      "Fast, well-documented networks with security designed in from the start: site surveys, copper and fibre cabling, managed Wi-Fi for offices, campuses and hotels with guest portals, firewalls, VPN and monitoring that small teams can actually run.",
    outcomes: ["Reliable coverage across every floor", "Threats stopped at the edge", "Clear documentation you own"],
    deliverables: ["Site survey & network design", "Structured cabling (copper & fibre)", "Wi-Fi for offices, campuses & hotels", "Firewall, VPN & segmentation", "Monitoring & security audits"],
    enquiry: "enterprise",
  },
  {
    slug: "office-workspace",
    number: "06",
    title: "Office Solutions & Workspace Setup",
    group: "workspace",
    capability: "hardware",
    featured: true,
    short: "A working office on day one: IT, furniture, equipment, classrooms and supplies in one plan.",
    intro:
      "Opening, moving or upgrading an office usually means coordinating a dozen vendors. We plan IT, furniture, power, cabling and AV together from your floor plan, equip smart classrooms and computer labs, supply office equipment and consumables on a schedule, and hand over a space that works on move-in day.",
    outcomes: ["A working office on move-in day", "One plan, one bill of materials, one contact", "Supplies that arrive before they run out"],
    deliverables: ["Technology plan from your floor plan", "Ergonomic furniture & fit-out", "Office equipment & supplies", "Smart classrooms & computer labs", "Digital signage & intercom", "Turnkey deployment"],
    enquiry: "workspace",
  },
  {
    slug: "hybrid-work",
    number: "07",
    title: "Meeting Rooms & Hybrid Work",
    group: "workspace",
    capability: "enterprise",
    short: "Video conferencing rooms and remote-work tools that give everyone the same meeting.",
    intro:
      "Hybrid works when people in the room and people on the call have the same experience. We combine collaboration tools, secure remote access and room technology to make that happen.",
    outcomes: ["Equal experience for remote staff", "Secure access from anywhere", "Simple, supported tooling"],
    deliverables: ["Video conferencing rooms", "Room booking & displays", "Collaboration suite setup", "Remote access & VPN", "Device management"],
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
    deliverables: ["Technology audit", "Digital transformation roadmap", "Integration engineering", "Vendor management"],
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
    deliverables: ["Cloud & on-premise hosting", "Migration", "CI/CD pipelines", "Monitoring & backups", "Cost optimisation"],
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
    title: "CCTV, Access Control & Digital Identity",
    group: "infrastructure",
    capability: "networks",
    short: "CCTV, biometric attendance, door access and single sign-on that protect people and every entry point.",
    intro:
      "Cameras that cover what matters, doors that know who may enter, attendance that feeds payroll, and one secure login for every tool. We make it simple for the right people to get in and hard for everyone else.",
    outcomes: ["Coverage where it matters", "Attendance that feeds payroll", "Audit-ready access logs"],
    deliverables: ["CCTV & IP surveillance", "Biometric attendance", "Door access & visitor management", "SSO & MFA", "Power backup (UPS)"],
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
  {
    slug: "digital-marketing",
    number: "15",
    title: "Digital Marketing & Growth",
    group: "workspace",
    capability: "ux",
    short: "Social media, SEO, ads and content, measured by enquiries, not likes.",
    intro:
      "Marketing should work like any other system: planned, measured and improved. We run social media, search and Google Business Profile, plan and manage ads on Google, Meta, YouTube and LinkedIn, produce the content, look after your reviews, and report each month on what brought in enquiries.",
    outcomes: ["More enquiries from search and social", "Campaigns with a tracked cost per result", "Plain-language monthly reports"],
    deliverables: ["Growth plan & channel strategy", "Social media management", "SEO & Google Business Profile", "Google, Meta & LinkedIn ads", "Content & creative production", "Reviews & reputation"],
    enquiry: "project",
  },
  {
    slug: "whatsapp-business",
    number: "16",
    title: "WhatsApp Business & Communication",
    group: "digital",
    capability: "ai",
    short: "WhatsApp Business API, chatbots, reminders and a shared team inbox, connected to your software.",
    intro:
      "Your customers, students, patients and guests already use WhatsApp. We set up the official WhatsApp Business Platform, build chatbots for bookings, FAQs and orders with hand-over to staff, send booking, fee, payment and delivery updates automatically, and connect it all to your website, billing, school or hospital software.",
    outcomes: ["Faster replies to every customer", "No lost leads from ads", "Fewer routine phone calls"],
    deliverables: ["WhatsApp Business API setup", "Chatbots & approved templates", "Notifications & reminders", "Click-to-WhatsApp lead capture", "Shared team inbox", "CRM & software integration"],
    enquiry: "project",
  },
  {
    slug: "office-supplies",
    number: "17",
    title: "Office Supplies & Procurement",
    group: "workspace",
    capability: "hardware",
    short: "Everything an office runs on, from furniture and equipment to stationery, toner and pantry supplies.",
    intro:
      "One supplier for everything an office uses: furniture and storage, photocopiers, projectors, shredders and safes, stationery, paper, toner and cartridges, pantry appliances and housekeeping supplies. Ordered with proper quotations and documentation, delivered on a recurring schedule so nothing runs out.",
    outcomes: ["One supplier, one invoice", "Supplies that arrive before they run out", "Quotations and records ready for audit"],
    deliverables: ["Office furniture & storage", "Office equipment (copiers, projectors, safes)", "Stationery & paper", "Toner, ink & cartridges", "Pantry & housekeeping supplies", "Recurring supply schedules"],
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
  title: `${services.length} capabilities.`,
  titleAccent: "One connected technology partner.",
  intro:
    "From software and intelligent infrastructure to digital experiences and hardware, our capabilities work together to deliver complete technology solutions.",
  metaTitle: "IT, Software & AI Services",
  metaDescription:
    "Custom software, ERP and apps, AI chatbots and automation, web design and branding, digital marketing, WhatsApp Business, IT hardware, networking, CCTV and complete office setup, from one technology partner.",
  detailCta: "Discuss this service",
  whoFor: "Who it’s for",
  seeSector: "See the sector",
  catalogueTitle: "Every service, branch by branch",
  catalogueIntro: "The full catalogue. Use one service on its own, or let them work together as one system.",
  sectorsTitle: "Built for your sector",
  sectorsIntro: "What we build most often for government, education, healthcare, banking, enterprise, retail, startups and hospitality.",
  sectorsLink: "See all industries",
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
