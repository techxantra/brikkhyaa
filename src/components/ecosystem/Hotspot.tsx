"use client";

import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { place, type Crop, type Pt } from "@/lib/tree";

type Side = "left" | "right" | "center" | "below";

const labelPos: Record<Side, string> = {
  left: "right-full top-1/2 mr-1 -translate-y-1/2",
  right: "left-full top-1/2 ml-1 -translate-y-1/2",
  center: "bottom-full left-1/2 mb-0.5 -translate-x-1/2",
  below: "top-full left-1/2 mt-0.5 -translate-x-1/2",
};

function Label({
  children,
  side,
  show,
  active,
  tone,
  className,
}: {
  children: ReactNode;
  side: Side;
  show: boolean;
  active: boolean;
  tone: "dark" | "light";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "pointer-events-none absolute rounded-full px-2.5 py-1 text-[0.7rem] font-medium tracking-wide whitespace-nowrap transition-[opacity,background-color,color] duration-300",
        labelPos[side],
        active
          ? tone === "dark"
            ? "bg-accent-soft text-ink"
            : "bg-forest text-paper"
          : tone === "dark"
            ? "bg-ink/70 text-paper/80 backdrop-blur-sm"
            : "bg-paper/85 text-ink/80 backdrop-blur-sm",
        show || active ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
        className,
      )}
    >
      {children}
    </span>
  );
}

const ring = (tone: "dark" | "light") =>
  cn(
    "absolute inset-1.5 rounded-full border transition-[border-color,scale] duration-300 group-hover:scale-110",
    tone === "dark" ? "border-accent-soft/0 group-hover:border-accent-soft/60" : "border-accent/0 group-hover:border-accent/60",
  );

/** A button pinned to a point of the tree (node, trunk, root). */
export function TreeButton({
  at,
  crop,
  label,
  srLabel,
  side = "right",
  showLabel = false,
  active = false,
  tone = "light",
  className,
  labelClassName,
  ...rest
}: {
  at: Pt;
  crop: Crop;
  label: ReactNode;
  srLabel?: string;
  side?: Side;
  showLabel?: boolean;
  active?: boolean;
  tone?: "dark" | "light";
  labelClassName?: string;
} & Omit<ComponentProps<"button">, "children">) {
  return (
    <span className={cn("absolute z-10 size-0", className)} style={place(at, crop)}>
      <button
        type="button"
        aria-label={srLabel}
        className="group absolute top-0 left-0 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
        {...rest}
      >
        <span aria-hidden className={cn(ring(tone), active && (tone === "dark" ? "scale-110 border-accent-soft" : "scale-110 border-accent"))} />
        <Label side={side} show={showLabel} active={active} tone={tone} className={labelClassName}>
          {label}
        </Label>
      </button>
    </span>
  );
}

/** A link pinned to a point of the tree (a service leaf). */
export function TreeLink({
  at,
  crop,
  href,
  label,
  side = "right",
  showLabel = false,
  active = false,
  tone = "light",
  className,
  labelClassName,
  size = "md",
  ...rest
}: {
  at: Pt;
  crop: Crop;
  href: string;
  label: ReactNode;
  side?: Side;
  showLabel?: boolean;
  active?: boolean;
  tone?: "dark" | "light";
  size?: "sm" | "md";
  labelClassName?: string;
} & Omit<ComponentProps<typeof Link>, "href" | "children">) {
  return (
    <span className={cn("absolute z-10 size-0", className)} style={place(at, crop)}>
      <Link
        href={href}
        className={cn(
          "group absolute top-0 left-0 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full",
          size === "sm" ? "size-9" : "size-11",
        )}
        {...rest}
      >
        <span aria-hidden className={cn(ring(tone), active && (tone === "dark" ? "border-accent-soft/70" : "border-accent/70"))} />
        <Label side={side} show={showLabel} active={active} tone={tone} className={labelClassName}>
          {label}
        </Label>
      </Link>
    </span>
  );
}
