import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * One full screen of content between the header and the site bar.
 * Pages are composed to fit a desktop screen; on phones they flow naturally.
 */
export function Screen({ children, className, label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <section aria-label={label} className={cn("shell relative flex min-h-[100dvh] flex-col pt-24 pb-10 md:pt-28 md:pb-20 short:pt-24 short:pb-14", className)}>
      {children}
    </section>
  );
}
