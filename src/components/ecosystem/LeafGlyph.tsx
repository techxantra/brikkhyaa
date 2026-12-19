import { cn } from "@/lib/cn";

/** A small leaf: filled once its service has been discovered. */
export function LeafGlyph({ filled, className }: { filled: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 20 12" className={cn("h-3 w-5 shrink-0", className)} aria-hidden>
      <path
        d="M1 6C5 0.5 13 0.5 19 6C13 11.5 5 11.5 1 6Z"
        fill={filled ? "#2BB24C" : "transparent"}
        stroke="#2BB24C"
        strokeWidth="1.3"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
