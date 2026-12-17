import Link from "next/link";
import { useId } from "react";
import { site } from "@/content/site";
import { brandColors, markGeometry as g, wordmark } from "@/lib/brand";
import { cn } from "@/lib/cn";

type MarkProps = {
  className?: string;
  /** Colour of the blue core; pass "currentColor" for single-colour use. */
  pith?: string;
  /** "full" shows every growth ring; "simple" is for very small sizes. */
  variant?: "full" | "simple";
  title?: string;
};

/**
 * The Brikkhyaa mark: a lowercase b drawn as a tree-ring cross-section.
 * Uses currentColor for the ink, so it adapts to light and dark sections.
 */
export function LogoMark({ className, variant = "full", title, pith = brandColors.accent }: MarkProps) {
  const id = useId().replace(/:/g, "");
  const simple = variant === "simple";
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <mask id={`crack-${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">
          <rect width="64" height="64" fill="#fff" />
          <path d={simple ? g.iconCrack : g.crack} fill="#000" />
        </mask>
      </defs>
      <path data-part="stem" d={g.stem} fill="currentColor" />
      <g mask={`url(#crack-${id})`} fill="none" stroke="currentColor">
        <path data-part="ring" d={g.bark} strokeWidth={simple ? 7 : 5} />
        {!simple && (
          <>
            <path data-part="ring" d={g.ring2} strokeWidth={2.2} />
            <path data-part="ring" d={g.ring3} strokeWidth={2} />
          </>
        )}
      </g>
      <circle data-part="pith" cx={g.pith.cx} cy={g.pith.cy} r={simple ? g.iconPithR : g.pith.r} fill={pith} />
    </svg>
  );
}

/** Header logo: mark + name, linking home. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" aria-label={`${site.legalName} — home`} className={cn("group inline-flex items-center gap-2.5", className)}>
      <LogoMark className="size-9 shrink-0 text-forest transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:-rotate-6" />
      <span className="flex flex-col leading-none">
        <span className="font-serif text-[1.65rem] tracking-[-0.01em]">{site.name}</span>
        <span className="mt-0.5 text-[0.55rem] font-medium tracking-[0.32em] uppercase opacity-70">Technologies</span>
      </span>
    </Link>
  );
}

/** The outlined "brikkhyaa" wordmark that scales to any width. */
export function Wordmark({ className, title = site.name }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox={`0 0 ${wordmark.width} ${wordmark.height}`}
      className={className}
      role="img"
      aria-label={title}
      preserveAspectRatio="xMinYMin meet"
    >
      <path d={wordmark.d} fill="currentColor" />
    </svg>
  );
}
