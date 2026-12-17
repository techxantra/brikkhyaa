/** Main menu, mobile tab bar and the slim site bar. */
export const mainNav = [
  { label: "Home", href: "/", icon: "home" },
  { label: "Services", href: "/services", icon: "grid" },
  { label: "About", href: "/about", icon: "leaf" },
  { label: "Contact", href: "/contact", icon: "chat" },
] as const;

export type NavIcon = (typeof mainNav)[number]["icon"];

export const headerCta = { label: "Start a project", href: "/contact" };

export const legalNav = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

export const siteBarCopy = {
  rights: "All rights reserved.",
  motionOn: "Pause motion",
  motionOff: "Play motion",
};
