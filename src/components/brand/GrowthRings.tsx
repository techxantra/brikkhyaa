"use client";

import { useMemo, useRef } from "react";
import { brandColors } from "@/lib/brand";
import { gsap, useGSAP } from "@/lib/gsap";
import { useMotionPrefs } from "@/components/motion/MotionProvider";

/**
 * Hero illustration: a large tree-ring cross-section drawn in fine lines.
 * Rings grow outward from an off-centre blue pith, the same visual language
 * as the logo. They draw in on load, then drift gently with the cursor.
 */

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function ringPath(cx: number, cy: number, r: number, waves: [number, number, number][], steps = 96) {
  const pts: [number, number][] = [];
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    let rr = r;
    for (const [amp, k, ph] of waves) rr += r * amp * Math.sin(k * t + ph);
    pts.push([cx + rr * Math.cos(t), cy + rr * Math.sin(t)]);
  }
  const f = (n: number) => n.toFixed(1);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < steps; i++) {
    const p0 = pts[(i - 1 + steps) % steps], p1 = pts[i], p2 = pts[(i + 1) % steps], p3 = pts[(i + 2) % steps];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + "Z";
}

export function GrowthRings({ className, rings = 15 }: { className?: string; rings?: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const { allowed } = useMotionPrefs();

  const paths = useMemo(() => {
    const rand = seeded(7);
    const pith = { x: 520, y: 520 };
    const out: { d: string; w: number; o: number }[] = [];
    let r = 18;
    for (let i = 0; i < rings; i++) {
      // Rings get wider apart outward, unevenly — like real growth years.
      r += 16 + rand() * 22 + i * 1.6;
      // Centre drifts up-left as the tree grows (more light on that side).
      const cx = pith.x - i * 9.5 - rand() * 4;
      const cy = pith.y - i * 7.5 - rand() * 4;
      const waves: [number, number, number][] = [
        [0.012 + rand() * 0.014, 3, rand() * 6],
        [0.006 + rand() * 0.01, 5, rand() * 6],
        [0.004 + rand() * 0.006, 9, rand() * 6],
      ];
      out.push({ d: ringPath(cx, cy, r, waves), w: i === rings - 1 ? 2.4 : 0.9 + rand() * 0.7, o: 0.25 + (i / rings) * 0.6 });
    }
    return { pith, rings: out };
  }, [rings]);

  useGSAP(
    () => {
      const svg = ref.current;
      if (!svg || !allowed) return;
      const lines = svg.querySelectorAll<SVGPathElement>("[data-ring]");
      gsap.set(lines, { strokeDasharray: 1, strokeDashoffset: 1 });
      const tl = gsap.timeline({ delay: 0.3 });
      tl.from(svg.querySelector("[data-pith]"), { scale: 0, transformOrigin: "50% 50%", duration: 1.2, ease: "expo.out" })
        .to(lines, { strokeDashoffset: 0, duration: 2.4, ease: "power3.inOut", stagger: 0.07 }, 0.15)
        .from(svg.querySelector("[data-crack]"), { scale: 0, svgOrigin: `${paths.pith.x} ${paths.pith.y}`, duration: 1.6, ease: "expo.out" }, 1.1);

      // Parallax: inner rings follow the cursor more than outer ones.
      const groups = Array.from(svg.querySelectorAll<SVGGElement>("[data-layer]"));
      const movers = groups.map((g) => ({
        x: gsap.quickTo(g, "x", { duration: 1.6, ease: "power3" }),
        y: gsap.quickTo(g, "y", { duration: 1.6, ease: "power3" }),
        depth: Number(g.dataset.depth ?? 1),
      }));
      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        movers.forEach((m) => {
          m.x(nx * 26 * m.depth);
          m.y(ny * 26 * m.depth);
        });
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      return () => window.removeEventListener("pointermove", onMove);
    },
    { dependencies: [allowed, paths], revertOnUpdate: true },
  );

  // Split rings into three depth layers for the parallax.
  const layers = [paths.rings.slice(0, 5), paths.rings.slice(5, 10), paths.rings.slice(10)];
  const { pith } = paths;

  return (
    <svg ref={ref} viewBox="0 0 1040 1040" className={className} aria-hidden fill="none" overflow="visible">
      {layers.map((layer, li) => (
        <g key={li} data-layer data-depth={1 - li / layers.length}>
          {layer.map((r, i) => (
            <path
              key={i}
              data-ring
              d={r.d}
              pathLength={1}
              stroke="currentColor"
              strokeWidth={r.w}
              strokeOpacity={r.o}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </g>
      ))}
      <g data-layer data-depth={1}>
        {/* The check: a V-shaped crack from the pith to the bark at 45°, as in the logo. */}
        <path
          data-crack
          d={`M${pith.x + 20} ${pith.y - 20} L${pith.x + 600} ${pith.y - 640} L${pith.x + 640} ${pith.y - 600} Z`}
          fill="var(--color-paper)"
        />
        <g data-pith>
          <circle cx={pith.x} cy={pith.y} r={30} fill={brandColors.glow} fillOpacity={0.4} />
          <circle cx={pith.x} cy={pith.y} r={11} fill={brandColors.accent} />
        </g>
      </g>
    </svg>
  );
}
