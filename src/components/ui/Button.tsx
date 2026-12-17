import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Magnetic } from "@/components/motion/Magnetic";
import { cn } from "@/lib/cn";

type Variant = "solid" | "outline" | "light" | "accent";

const styles: Record<Variant, string> = {
  solid: "bg-ink text-paper hover:bg-forest",
  accent: "bg-forest text-paper hover:bg-accent",
  outline: "border border-current/25 hover:border-current hover:bg-current/[0.04]",
  light: "bg-paper text-ink hover:bg-accent hover:text-paper",
};

function Inner({ children, arrow }: { children: ReactNode; arrow: boolean }) {
  return (
    <>
      <span className="roll">
        <span>{children}</span>
        <span aria-hidden>{children}</span>
      </span>
      {arrow && (
        <span aria-hidden className="relative grid size-6 place-items-center overflow-hidden rounded-full bg-current/10">
          <svg viewBox="0 0 16 16" className="size-3 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-[180%]" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M2 8h11M9 4l4 4-4 4" />
          </svg>
          <svg viewBox="0 0 16 16" className="absolute size-3 -translate-x-[180%] transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-0" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M2 8h11M9 4l4 4-4 4" />
          </svg>
        </span>
      )}
    </>
  );
}

const base =
  "group inline-flex items-center gap-3 rounded-full px-6 py-3.5 text-[0.95rem] font-medium transition-colors duration-500 ease-[var(--ease-out-expo)] disabled:pointer-events-none disabled:opacity-50";

/** Pill link that pulls toward the cursor. */
export function ButtonLink({
  href,
  children,
  variant = "solid",
  arrow = true,
  className,
  magnetic = true,
  ...rest
}: { href: string; variant?: Variant; arrow?: boolean; magnetic?: boolean } & Omit<ComponentProps<typeof Link>, "href">) {
  const link = (
    <Link href={href} className={cn(base, styles[variant], className)} {...rest}>
      <Inner arrow={arrow}>{children}</Inner>
    </Link>
  );
  return magnetic ? <Magnetic>{link}</Magnetic> : link;
}

/** Pill button (forms, toggles). */
export function Button({
  children,
  variant = "solid",
  arrow = true,
  className,
  magnetic = true,
  ...rest
}: { variant?: Variant; arrow?: boolean; magnetic?: boolean } & ComponentProps<"button">) {
  const button = (
    <button className={cn(base, styles[variant], className)} {...rest}>
      <Inner arrow={arrow}>{children}</Inner>
    </button>
  );
  return magnetic ? <Magnetic>{button}</Magnetic> : button;
}
