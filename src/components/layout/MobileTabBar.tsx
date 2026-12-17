"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { mainNav, type NavIcon } from "@/content/navigation";
import { cn } from "@/lib/cn";
import { isActive } from "./Header";

function Icon({ name }: { name: NavIcon }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (name) {
    case "home":
      return (
        <svg viewBox="0 0 24 24" className="size-[22px]" {...common}>
          <path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" />
        </svg>
      );
    case "grid":
      return (
        <svg viewBox="0 0 24 24" className="size-[22px]" {...common}>
          <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
          <circle cx="16.75" cy="16.75" r="3.25" />
        </svg>
      );
    case "leaf":
      return (
        <svg viewBox="0 0 24 24" className="size-[22px]" {...common}>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12.8" cy="12.8" r="4" />
          <path d="M13.5 10.5 19 5" />
        </svg>
      );
    case "chat":
      return (
        <svg viewBox="0 0 24 24" className="size-[22px]" {...common}>
          <path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z" />
        </svg>
      );
  }
}

/** Bottom tab bar for quick access to the main pages on phones. */
export function MobileTabBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Quick links"
      className="fixed inset-x-0 bottom-0 z-50 px-3 pb-[calc(0.6rem+env(safe-area-inset-bottom))] md:hidden"
    >
      <ul className="mx-auto flex max-w-md items-stretch justify-between rounded-[1.4rem] border border-line-dark bg-ink/92 p-1.5 text-paper shadow-[0_10px_40px_-10px_rgb(0_0_0/0.5)] backdrop-blur-xl">
        {mainNav.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href} className="relative flex-1">
              {active && (
                <motion.span
                  layoutId="tab-pill"
                  className="absolute inset-0 rounded-[1rem] bg-paper/12"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex flex-col items-center gap-1 rounded-[1rem] py-2 text-[0.68rem] font-medium tracking-wide transition-colors",
                  active ? "text-paper" : "text-paper/55",
                )}
              >
                <Icon name={item.icon} />
                {item.label}
                {active && <span aria-hidden className="absolute top-1.5 right-[calc(50%-18px)] size-1.5 rounded-full bg-accent-soft" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
