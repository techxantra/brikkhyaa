"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { useMotionPrefs } from "./MotionProvider";

type RevealProps = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /** Seconds to wait before starting. */
  delay?: number;
  /** "load" plays immediately (hero), "scroll" waits until it scrolls into view. */
  trigger?: "load" | "scroll";
  id?: string;
};

/**
 * Text that slides up line by line from behind a mask.
 * With motion paused or reduced, the text simply renders as-is.
 */
export function Reveal({ as: Tag = "div", children, className, delay = 0, trigger = "scroll", id }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const { allowed } = useMotionPrefs();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (!allowed) {
        el.classList.remove("reveal-pending");
        return;
      }
      const split = SplitText.create(el, {
        type: "lines",
        mask: "lines",
        linesClass: "reveal-line",
        autoSplit: true,
        onSplit(self) {
          el.classList.remove("reveal-pending");
          return gsap.from(self.lines, {
            yPercent: 115,
            rotate: 1.5,
            transformOrigin: "0% 0%",
            duration: 1.25,
            ease: "expo.out",
            stagger: 0.09,
            delay,
            scrollTrigger: trigger === "scroll" ? { trigger: el, start: "top 90%", once: true } : undefined,
          });
        },
      });
      return () => split.revert();
    },
    { dependencies: [allowed], revertOnUpdate: true },
  );

  return (
    <Tag ref={ref} id={id} className={cn(className, "reveal-pending")}>
      {children}
    </Tag>
  );
}

/** Fades and lifts any block into view. */
export function FadeIn({
  as: Tag = "div",
  children,
  className,
  delay = 0,
  y = 28,
  stagger,
}: {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  /** When set, animates direct children one after another. */
  stagger?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const { allowed } = useMotionPrefs();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !allowed) return;
      const targets = stagger ? Array.from(el.children) : el;
      gsap.from(targets, {
        autoAlpha: 0,
        y,
        duration: 1.1,
        ease: "expo.out",
        delay,
        stagger,
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      });
    },
    { dependencies: [allowed], revertOnUpdate: true },
  );

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
