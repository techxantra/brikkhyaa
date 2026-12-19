"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * The home page is one screen, so its bar is pinned to the bottom edge.
 * Every other page scrolls, so the bar sits at the end of the page instead.
 */
export function SiteBarFrame({ children }: { children: ReactNode }) {
  const pinned = usePathname() === "/";
  return (
    <div className={pinned ? "pb-tabbar md:pointer-events-none md:fixed md:inset-x-0 md:bottom-0 md:z-40 md:pb-0" : "pb-tabbar md:pb-0"}>
      <div
        className={
          pinned
            ? "shell flex flex-col gap-3 border-t border-line py-4 text-xs text-muted md:pointer-events-auto md:flex-row md:items-center md:justify-between md:border-0 md:bg-paper/85 md:py-3.5 md:backdrop-blur"
            : "shell flex flex-col gap-3 border-t border-line py-5 text-xs text-muted md:flex-row md:items-center md:justify-between"
        }
      >
        {children}
      </div>
    </div>
  );
}
