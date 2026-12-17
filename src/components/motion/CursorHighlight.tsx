"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useMotionPrefs } from "./MotionProvider";

/**
 * A soft blue light that trails the mouse, plus a small dot that grows over
 * links and buttons. Hidden on touch screens and when motion is off.
 */
export function CursorHighlight() {
  const glow = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const { allowed } = useMotionPrefs();

  useGSAP(
    () => {
      if (!allowed || !glow.current || !dot.current) return;
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

      const g = glow.current;
      const d = dot.current;
      gsap.set([g, d], { xPercent: -50, yPercent: -50, autoAlpha: 0 });
      const gx = gsap.quickTo(g, "x", { duration: 0.9, ease: "power3" });
      const gy = gsap.quickTo(g, "y", { duration: 0.9, ease: "power3" });
      const dx = gsap.quickTo(d, "x", { duration: 0.18, ease: "power3" });
      const dy = gsap.quickTo(d, "y", { duration: 0.18, ease: "power3" });
      let shown = false;

      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        if (!shown) {
          shown = true;
          gsap.set([g, d], { x: e.clientX, y: e.clientY });
          gsap.to([g, d], { autoAlpha: 1, duration: 0.4 });
        }
        gx(e.clientX);
        gy(e.clientY);
        dx(e.clientX);
        dy(e.clientY);
        const interactive = (e.target as Element | null)?.closest?.("a, button, [role='button'], label, input, select, textarea");
        gsap.to(d, { scale: interactive ? 3.2 : 1, duration: 0.35, ease: "power3", overwrite: "auto" });
      };
      const leave = () => {
        shown = false;
        gsap.to([g, d], { autoAlpha: 0, duration: 0.3 });
      };

      window.addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
      return () => {
        window.removeEventListener("pointermove", move);
        document.documentElement.removeEventListener("pointerleave", leave);
      };
    },
    { dependencies: [allowed], revertOnUpdate: true },
  );

  if (!allowed) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[60] hidden overflow-hidden [@media(hover:hover)_and_(pointer:fine)]:block">
      <div
        ref={glow}
        className="invisible absolute top-0 left-0 size-[38rem] rounded-full opacity-0 mix-blend-multiply"
        style={{ background: "radial-gradient(circle, rgb(27 94 59 / 0.13) 0%, rgb(18 163 145 / 0.07) 35%, transparent 65%)" }}
      />
      <div ref={dot} className="invisible absolute top-0 left-0 size-2.5 rounded-full bg-accent opacity-0" />
    </div>
  );
}
