"use client";

import { siteBarCopy } from "@/content/navigation";
import { cn } from "@/lib/cn";
import { useMotionPrefs } from "./MotionProvider";

/** Lets visitors pause or resume every animation on the site. */
export function MotionToggle({ className, compact = false }: { className?: string; compact?: boolean }) {
  const { paused, reduced, setPaused } = useMotionPrefs();
  const label = paused ? siteBarCopy.motionOff : siteBarCopy.motionOn;

  return (
    <button
      type="button"
      onClick={() => setPaused(!paused)}
      aria-pressed={paused}
      title={reduced ? "Your system asks for reduced motion, so animations are already still." : label}
      className={cn("group inline-flex items-center gap-2 transition-opacity hover:opacity-70", className)}
    >
      <span aria-hidden className="relative grid size-4 place-items-center">
        {paused ? (
          <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor">
            <path d="M4 2.5v11l9-5.5z" />
          </svg>
        ) : (
          <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor">
            <rect x="3.5" y="2.5" width="3" height="11" rx="0.6" />
            <rect x="9.5" y="2.5" width="3" height="11" rx="0.6" />
          </svg>
        )}
      </span>
      <span className={cn(compact && "sr-only")}>{label}</span>
    </button>
  );
}
