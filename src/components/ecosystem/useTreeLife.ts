"use client";

import { useEffect, type RefObject } from "react";

/**
 * Brings an EcoTree to life with one animation loop and direct DOM writes
 * (no React renders per frame):
 *  - branches sway in a slow breeze and lean away from a passing cursor,
 *  - leaves flutter, more when the cursor moves through them,
 *  - capability nodes glow brighter as the cursor approaches,
 *  - the canopy drifts a little against the cursor (parallax).
 * Only runs while the tree is on screen and the tab is visible.
 */
export function useTreeLife(ref: RefObject<SVGSVGElement | null>, enabled: boolean) {
  useEffect(() => {
    const svg = ref.current;
    if (!svg || !enabled) return;

    const branchEls = Array.from(svg.querySelectorAll<SVGGElement>("[data-branch]")).map((el) => ({
      el,
      bx: Number(el.dataset.bx),
      by: Number(el.dataset.by),
      tx: Number(el.dataset.tx),
      ty: Number(el.dataset.ty),
      i: Number(el.dataset.i),
      lean: 0,
      halo: el.querySelector<SVGCircleElement>("[data-node-halo]"),
      haloR: Number(el.querySelector<SVGCircleElement>("[data-node-halo]")?.getAttribute("r") ?? 28),
      glow: 0,
    }));
    const leafEls = Array.from(svg.querySelectorAll<SVGGElement>("[data-leaf]")).map((el, j) => ({
      el,
      x: Number(el.dataset.x),
      y: Number(el.dataset.y),
      a: Number(el.dataset.a),
      j,
      rustle: 0,
    }));
    const canopy = svg.querySelector<SVGGElement>("[data-canopy]");

    const pointer = { x: 0, y: 0, has: false, speed: 0, lastX: 0, lastY: 0 };
    const view = svg.viewBox.baseVal;
    let px = 0, py = 0;
    let raf = 0;
    let visible = true;
    let t = 0;
    let last = performance.now();

    const toSvg = (cx: number, cy: number) => {
      const ctm = svg.getScreenCTM();
      if (!ctm) return null;
      const q = new DOMPoint(cx, cy).matrixTransform(ctm.inverse());
      return { x: q.x, y: q.y };
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const q = toSvg(e.clientX, e.clientY);
      if (!q) return;
      if (pointer.has) pointer.speed = Math.min(60, pointer.speed + Math.hypot(q.x - pointer.lastX, q.y - pointer.lastY));
      pointer.x = pointer.lastX = q.x;
      pointer.y = pointer.lastY = q.y;
      pointer.has = true;
    };
    const onLeave = () => (pointer.has = false);

    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      pointer.speed *= Math.exp(-dt * 4);
      const k = 1 - Math.exp(-dt * 5);

      for (const b of branchEls) {
        let lean = 0;
        let glow = 0;
        if (pointer.has) {
          const d = Math.hypot(pointer.x - b.tx, pointer.y - b.ty);
          const near = Math.max(0, 1 - d / 300);
          // Lean away from the cursor, like a hand brushing past: a small
          // rotation θ about the base moves the tip by θ·(−vy, vx).
          const vx = b.tx - b.bx, vy = b.ty - b.by, vl = Math.hypot(vx, vy) || 1;
          const ax = (b.tx - pointer.x) / (d || 1), ay = (b.ty - pointer.y) / (d || 1);
          lean = near * 2.6 * ((-vy * ax + vx * ay) / vl);
          glow = Math.max(0, 1 - d / 160);
        }
        b.lean += (lean - b.lean) * k;
        b.glow += (glow - b.glow) * k;
        const sway = Math.sin(t * 0.55 + b.i * 1.3) * 0.55 + Math.sin(t * 0.21 + b.i) * 0.35;
        b.el.setAttribute("transform", `rotate(${(sway + b.lean).toFixed(3)} ${b.bx} ${b.by})`);
        if (b.halo) {
          b.halo.setAttribute("r", (b.haloR * (1 + b.glow * 0.6 + Math.sin(t * 1.4 + b.i) * 0.05)).toFixed(2));
        }
      }

      for (const l of leafEls) {
        if (pointer.has) {
          const d = Math.hypot(pointer.x - l.x, pointer.y - l.y);
          if (d < 130) l.rustle = Math.min(1, l.rustle + (pointer.speed / 60) * (1 - d / 130) * dt * 14);
        }
        l.rustle *= Math.exp(-dt * 1.6);
        const flutter = Math.sin(t * 1.7 + l.j * 2.1) * 2.2 + Math.sin(t * 9 + l.j) * 7 * l.rustle;
        l.el.setAttribute("transform", `translate(${l.x} ${l.y}) rotate(${(l.a + flutter).toFixed(2)})`);
      }

      if (canopy) {
        const tx = pointer.has ? -((pointer.x - (view.x + view.width / 2)) / view.width) * 14 : 0;
        const ty = pointer.has ? -((pointer.y - (view.y + view.height / 2)) / view.height) * 6 : 0;
        px += (tx - px) * (1 - Math.exp(-dt * 2));
        py += (ty - py) * (1 - Math.exp(-dt * 2));
        canopy.setAttribute("transform", `translate(${px.toFixed(2)} ${py.toFixed(2)})`);
      }

      raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (!raf && visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    io.observe(svg);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", wake);
    wake();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", wake);
      branchEls.forEach((b) => {
        b.el.removeAttribute("transform");
        b.halo?.setAttribute("r", String(b.haloR));
      });
      leafEls.forEach((l) => l.el.setAttribute("transform", `translate(${l.x} ${l.y}) rotate(${l.a})`));
      canopy?.removeAttribute("transform");
    };
  }, [ref, enabled]);
}
