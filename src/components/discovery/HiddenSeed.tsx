"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { discoveryCopy, facts, type FactId } from "@/content/ecosystem";
import { cn } from "@/lib/cn";
import { discover, useDiscovery } from "@/lib/discovery";

/**
 * A faint glint tucked into a scene. Selecting it reveals a true fact about
 * the company and records the find. Hidden when the visitor turns hints off.
 */
export function HiddenSeed({
  id,
  className,
  style,
  tone = "light",
  placement = "top",
}: {
  id: FactId;
  className?: string;
  style?: CSSProperties;
  tone?: "light" | "dark";
  placement?: "top" | "bottom" | "left" | "right";
}) {
  const s = useDiscovery();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const panelId = useId();
  const fact = facts.find((f) => f.id === id);
  const found = s.fact.includes(id);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  if (!fact || s.quiet) return null;

  const pos = {
    top: "bottom-5 left-0 -translate-x-1/2",
    bottom: "top-5 left-0 -translate-x-1/2",
    left: "right-5 top-0 -translate-y-1/2",
    right: "left-5 top-0 -translate-y-1/2",
  }[placement];

  return (
    <span ref={wrap} className={cn("absolute z-20 size-0", className)} style={style}>
      <button
        type="button"
        onClick={() => {
          discover("fact", id);
          setOpen((o) => !o);
        }}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={discoveryCopy.seedLabel}
        className="group absolute top-0 left-0 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
      >
        <span
          aria-hidden
          className={cn(
            "seed-glint absolute size-5 rounded-full",
            tone === "dark" ? "bg-accent-soft/25" : "bg-accent/20",
            found && "opacity-0",
          )}
        />
        <span
          aria-hidden
          className={cn(
            "relative size-1.5 rounded-full transition-transform duration-300 group-hover:scale-150",
            tone === "dark" ? "bg-accent-soft" : "bg-accent",
            found && "size-2 ring-2 ring-current/20",
          )}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.span
            id={panelId}
            role="note"
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, transition: { duration: 0.18 } }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              "absolute block w-64 rounded-2xl border p-4 text-left text-sm leading-relaxed shadow-[0_24px_60px_-24px_rgb(0_0_0/0.5)]",
              tone === "dark" ? "border-line-dark bg-ink-2 text-paper/85" : "border-line bg-paper text-ink/85",
              pos,
            )}
          >
            <span className={cn("eyebrow mb-1.5 block !text-[0.62rem]", tone === "dark" ? "text-accent-soft" : "text-accent")}>
              {discoveryCopy.factFound}
            </span>
            {fact.text}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
