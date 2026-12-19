/**
 * Industries we serve: the /industries page, the home "Working with" line
 * and search data. Each sector links to the services it uses most.
 */
export type Industry = {
  id: string;
  name: string;
  line: string;
  work: string[];
  services: string[];
};

export const industries: Industry[] = [
  {
    id: "government",
    name: "Government",
    line: "Departments, PSUs and public bodies that need accessible, secure and traceable systems.",
    work: [
      "GIGW-compliant, accessible government websites",
      "E-governance portals and digital approval workflows",
      "Digitisation of paper files, registers and archives",
      "Citizen chatbots in English, Hindi and Assamese",
      "Secure networks, CCTV and access control for offices",
    ],
    services: ["web-design-ux", "custom-software-saas", "ai-llm-data", "identity-biometric-security"],
  },
  {
    id: "education",
    name: "Education",
    line: "Schools, colleges and training institutes, from the admissions office to the classroom.",
    work: [
      "School and college management: admissions, fees, exams, report cards",
      "Smart classrooms with interactive panels and computer labs",
      "Campus-wide Wi-Fi and networks",
      "Fee reminders and notices to parents on WhatsApp",
      "Learning platforms and biometric attendance",
    ],
    services: ["custom-software-saas", "office-workspace", "networking-cybersecurity", "whatsapp-business", "learning-training"],
  },
  {
    id: "healthcare",
    name: "Healthcare",
    line: "Hospitals, clinics, labs and pharmacies where systems must be reliable every hour.",
    work: [
      "Hospital and clinic management: OPD, billing, pharmacy and lab",
      "Appointment booking and reminders on WhatsApp",
      "Secure networks, servers and tested backup for patient records",
      "CCTV, access control and staff attendance",
      "Document AI for forms, reports and claims",
    ],
    services: ["custom-software-saas", "whatsapp-business", "it-hardware-infrastructure", "identity-biometric-security", "ai-llm-data"],
  },
  {
    id: "banking",
    name: "Banking & finance",
    line: "Banks, NBFCs, co-operatives and finance teams that cannot compromise on security.",
    work: [
      "Secure branch networks, firewalls and VPN",
      "Branch computers, printers and annual maintenance",
      "CCTV, access control and biometric attendance",
      "Document AI and OCR for KYC and loan forms",
      "Dashboards for collections, branches and targets",
    ],
    services: ["networking-cybersecurity", "it-hardware-infrastructure", "identity-biometric-security", "ai-llm-data"],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    line: "Growing organisations with several teams, sites and systems to bring together.",
    work: [
      "ERP, HR, inventory and procurement systems",
      "IT infrastructure across multiple sites",
      "Meeting rooms and hybrid work",
      "AI automation for repetitive back-office work",
      "One annual maintenance contract for everything",
    ],
    services: ["custom-software-saas", "consulting-integration", "hybrid-work", "ai-llm-data", "cloud-devops"],
  },
  {
    id: "retail",
    name: "Retail",
    line: "Shops, chains and distributors that sell in store and online.",
    work: [
      "Billing connected to inventory and accounts",
      "Order and delivery updates on WhatsApp",
      "Digital marketing, Google Business Profile and reviews",
      "Footfall counting and store CCTV",
      "Store Wi-Fi, POS hardware and printers",
    ],
    services: ["custom-software-saas", "whatsapp-business", "digital-marketing", "identity-biometric-security"],
  },
  {
    id: "startups",
    name: "Startups",
    line: "Young teams that need to launch fast and look established from day one.",
    work: [
      "MVP web and mobile apps with source code you own",
      "Brand identity, website and launch campaigns",
      "Cloud hosting that stays affordable as you grow",
      "Laptops and a ready-to-work office for the team",
      "Growth marketing measured by enquiries",
    ],
    services: ["custom-software-saas", "web-design-ux", "cloud-devops", "office-supplies", "digital-marketing"],
  },
  {
    id: "hospitality",
    name: "Hospitality",
    line: "Hotels, resorts, restaurants and cafés where every guest notices the details.",
    work: [
      "Guest Wi-Fi with portals and roaming across the property",
      "Bookings, FAQs and guest messaging on WhatsApp",
      "Online reviews and reputation management",
      "Integration with your PMS and billing",
      "CCTV, access control and digital signage",
    ],
    services: ["networking-cybersecurity", "whatsapp-business", "digital-marketing", "office-workspace"],
  },
];

export const industriesPage = {
  metaTitle: "Industries we serve",
  metaDescription:
    "Technology for government, education, healthcare, banking, enterprise, retail, startups and hospitality: software, AI, WhatsApp, IT hardware, networks, CCTV and office setup.",
  eyebrow: "Industries",
  title: "Eight sectors.",
  titleAccent: "Built around how each one works.",
  intro:
    "Every sector has its own rules, rhythms and pressure points. Here is what we build most often for each one.",
  workLabel: "What we deliver",
  servicesLabel: "Related services",
  cta: "Discuss your sector",
};
