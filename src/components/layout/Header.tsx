"use client";

import { motion, useMotionValueEvent, useScroll } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { DiscoveryChip } from "@/components/discovery/DiscoveryJournal";
import { MotionToggle } from "@/components/motion/MotionToggle";
import { ButtonLink } from "@/components/ui/Button";
import { headerCta, mainNav } from "@/content/navigation";
import { cn } from "@/lib/cn";

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > 240 && y > prev);
  });

  return (
    <motion.header
      initial={false}
      animate={{ y: hidden ? "-110%" : "0%" }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-x-0 top-0 z-50"
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>
      <div
        className={cn(
          "transition-[background-color,box-shadow,backdrop-filter] duration-500",
          scrolled
            ? "bg-paper/85 shadow-[0_1px_0_var(--color-line)] backdrop-blur-xl"
            : "bg-transparent",
        )}
      >
        <div className="shell flex h-20 items-center justify-between gap-6">
          <Logo />

          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1 rounded-full border border-line bg-paper/60 p-1 backdrop-blur">
              {mainNav.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href} className="relative">
                    {active && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-full bg-ink"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative block rounded-full px-4 py-2 text-sm font-medium transition-colors",
                        active ? "text-paper" : "text-ink/75 hover:text-ink",
                      )}
                    >
                      <span className="roll">
                        <span>{item.label}</span>
                        <span aria-hidden>{item.label}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-3 lg:gap-5">
            <DiscoveryChip />
            <div className="hidden items-center gap-5 lg:flex">
              <MotionToggle compact className="text-muted" />
              <ButtonLink href={headerCta.href} className="py-2.5 pr-2.5">
                {headerCta.label}
              </ButtonLink>
            </div>
            <Link
              href={headerCta.href}
              className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper lg:hidden"
            >
              Contact
            </Link>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
