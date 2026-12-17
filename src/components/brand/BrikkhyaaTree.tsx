"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useMotionPrefs } from "@/components/motion/MotionProvider";
import { services, type Service, type ServiceGroup } from "@/content/services";
import { brandColors } from "@/lib/brand";
import { gsap, useGSAP } from "@/lib/gsap";

/**
 * The Brikkhyaa tree, in two halves:
 *  - "canopy": three branches, one leaf per service (Services page).
 *  - "roots": four roots, one per process step (About page).
 * Both grow on arrival; the canopy then sways in a slow breeze.
 */

const GROUND = 540;
const TRUNK = { x: 600, base: GROUND, fork: 380 };

const groupLayout: Record<ServiceGroup, { x: number; y: number; from: number; to: number }> = {
  digital: { x: 330, y: 270, from: -172, to: -62 },
  infrastructure: { x: 600, y: 190, from: -142, to: -38 },
  workspace: { x: 870, y: 270, from: -118, to: -8 },
};

const rad = (d: number) => (d * Math.PI) / 180;
const f = (n: number) => +n.toFixed(1);

type Leaf = { s: Service; x: number; y: number; angle: number };

function buildCanopy() {
  const limbs: string[] = [];
  const twigs: string[] = [];
  const leaves: Leaf[] = [];
  (Object.keys(groupLayout) as ServiceGroup[]).forEach((g) => {
    const L = groupLayout[g];
    limbs.push(`M${TRUNK.x} ${TRUNK.fork} C${TRUNK.x} ${TRUNK.fork - 70} ${f(L.x + (TRUNK.x - L.x) * 0.35)} ${L.y + 90} ${L.x} ${L.y}`);
    const items = services.filter((s) => s.group === g);
    items.forEach((s, i) => {
      const t = items.length === 1 ? 0.5 : i / (items.length - 1);
      const a = L.from + (L.to - L.from) * t;
      const r = 150 + (i % 2 ? 34 : 0);
      const x = L.x + Math.cos(rad(a)) * r;
      const y = L.y + Math.sin(rad(a)) * r;
      const mx = (L.x + x) / 2 + Math.cos(rad(a + 90)) * 16;
      const my = (L.y + y) / 2 + Math.sin(rad(a + 90)) * 16;
      twigs.push(`M${L.x} ${L.y} Q${f(mx)} ${f(my)} ${f(x)} ${f(y)}`);
      leaves.push({ s, x: f(x), y: f(y), angle: f(a) });
    });
  });
  return { limbs, twigs, leaves };
}

/** Roots ending under equal columns (150, 450, 750, 1050 for four). */
function buildRoots(count: number) {
  const depth = [820, 860, 860, 820];
  return Array.from({ length: count }, (_, i) => {
    const e = { x: 150 + i * (900 / Math.max(count - 1, 1)), y: depth[i % depth.length] };
    const sx = TRUNK.x + (i - (count - 1) / 2) * 14;
    const d = `M${sx} ${GROUND} C${sx} ${GROUND + 90} ${f(e.x + (sx - e.x) * 0.3)} ${e.y - 160} ${e.x} ${e.y}`;
    const side = e.x < TRUNK.x ? -1 : 1;
    const midX = (sx + e.x) / 2;
    const midY = (GROUND + e.y) / 2 + 10;
    const rootlets = [
      `M${f(midX)} ${f(midY)} q${side * 40} 14 ${side * 72} 58`,
      `M${f(midX + (e.x - midX) * 0.55)} ${f(midY + (e.y - midY) * 0.55)} q${-side * 30} 22 ${-side * 26} 60`,
    ];
    return { d, e, rootlets };
  });
}

const canopy = buildCanopy();

function leafPath(size = 1) {
  const l = 38 * size, w = 13 * size;
  return `M0 0 C${f(l * 0.25)} ${-w} ${f(l * 0.75)} ${-w} ${l} 0 C${f(l * 0.75)} ${w} ${f(l * 0.25)} ${w} 0 0Z`;
}

type Props = {
  variant: "canopy" | "roots";
  className?: string;
  /** Roots variant: number of roots (process steps). */
  rootCount?: number;
  /** Canopy variant: called when a leaf is hovered or focused. */
  onActiveChange?: (service: Service | null) => void;
};

export function BrikkhyaaTree({ variant, className, rootCount = 4, onActiveChange }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  const { allowed } = useMotionPrefs();
  const [active, setActiveSlug] = useState<string | null>(null);
  const roots = variant === "roots" ? buildRoots(rootCount) : [];

  const setActive = (s: Service | null) => {
    setActiveSlug(s?.slug ?? null);
    onActiveChange?.(s);
  };

  useGSAP(
    () => {
      const svg = ref.current;
      if (!svg || !allowed) return;
      const q = (sel: string) => svg.querySelectorAll<SVGElement>(sel);
      gsap.set(q("[data-draw]"), { strokeDasharray: 1, strokeDashoffset: 1 });
      const tl = gsap.timeline({ delay: 0.35 });
      tl.from(q("[data-ground]"), { scaleX: 0, svgOrigin: `${TRUNK.x} ${GROUND}`, duration: 1.1, ease: "expo.out" });

      if (variant === "roots") {
        tl.to(q("[data-root]"), { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut", stagger: 0.14 }, 0.2)
          .to(q("[data-rootlet]"), { strokeDashoffset: 0, duration: 0.8, ease: "power2.out", stagger: 0.04 }, 0.9)
          .from(q("[data-node]"), { scale: 0, transformOrigin: "50% 50%", duration: 0.7, ease: "back.out(3)", stagger: 0.12 }, 1.2);
        return;
      }

      tl.to(q("[data-trunk]"), { strokeDashoffset: 0, duration: 0.8, ease: "power2.inOut" }, 0.1)
        .to(q("[data-limb]"), { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut", stagger: 0.1 }, 0.6)
        .to(q("[data-twig]"), { strokeDashoffset: 0, duration: 0.6, ease: "power2.out", stagger: 0.03 }, 1.1)
        .from(q("[data-leaf]"), { scale: 0, transformOrigin: "0% 50%", duration: 0.8, ease: "back.out(2.6)", stagger: 0.05 }, 1.4)
        .from(q("[data-label]"), { scale: 0, transformOrigin: "50% 50%", duration: 0.6, ease: "back.out(3)", stagger: 0.08 }, 1.3);

      gsap.to(q("[data-sway]"), {
        rotate: 0.9,
        svgOrigin: `${TRUNK.x} ${TRUNK.base}`,
        duration: 4.5,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        delay: 2.6,
      });
    },
    { dependencies: [allowed, variant], revertOnUpdate: true },
  );

  if (variant === "roots") {
    return (
      <svg ref={ref} viewBox="0 500 1200 380" className={className} aria-hidden fill="none">
        <line data-ground x1={40} x2={1160} y1={GROUND} y2={GROUND} stroke="var(--color-line)" strokeWidth={1.5} />
        {/* trunk stump */}
        <path d={`M${TRUNK.x} 500 L${TRUNK.x} ${GROUND + 6}`} stroke={brandColors.forest} strokeWidth={26} strokeLinecap="round" />
        <g stroke={brandColors.forest} strokeLinecap="round">
          {roots.map((r, i) => (
            <g key={i}>
              <path data-draw data-root d={r.d} pathLength={1} strokeWidth={7 - i * 0.5} />
              {r.rootlets.map((d, k) => (
                <path key={k} data-draw data-rootlet d={d} pathLength={1} strokeWidth={2} strokeOpacity={0.55} />
              ))}
            </g>
          ))}
        </g>
        {roots.map((r, i) => (
          <g key={i} data-node>
            <circle cx={r.e.x} cy={r.e.y} r={11} fill="#fff" stroke={brandColors.forest} strokeWidth={2.5} />
            <circle cx={r.e.x} cy={r.e.y} r={4.5} fill={brandColors.accent} />
          </g>
        ))}
      </svg>
    );
  }

  return (
    <svg ref={ref} viewBox="0 -60 1200 610" className={className} role="group" aria-label="Our services as a tree: three branches, one leaf per service">
      <line data-ground x1={300} x2={900} y1={GROUND} y2={GROUND} stroke="var(--color-line)" strokeWidth={1.5} />
      <path
        data-draw
        data-trunk
        d={`M${TRUNK.x} ${TRUNK.base + 6} L${TRUNK.x} ${TRUNK.fork - 4}`}
        pathLength={1}
        stroke={brandColors.forest}
        strokeWidth={26}
        strokeLinecap="round"
        fill="none"
      />
      <g data-sway>
        <g stroke={brandColors.forest} fill="none" strokeLinecap="round">
          {canopy.limbs.map((d) => (
            <path key={d} data-draw data-limb d={d} pathLength={1} strokeWidth={13} />
          ))}
          {canopy.twigs.map((d) => (
            <path key={d} data-draw data-twig d={d} pathLength={1} strokeWidth={4.5} strokeOpacity={0.8} />
          ))}
        </g>

        {canopy.leaves.map((l) => {
          const on = active === l.s.slug;
          return (
            <Link
              key={l.s.slug}
              href={`/services/${l.s.slug}`}
              aria-label={l.s.title}
              onMouseEnter={() => setActive(l.s)}
              onFocus={() => setActive(l.s)}
              onMouseLeave={() => setActive(null)}
              onBlur={() => setActive(null)}
              className="cursor-pointer outline-none"
            >
              <g transform={`translate(${l.x} ${l.y}) rotate(${l.angle})`}>
                <path data-leaf d={leafPath(on ? 1.4 : 1)} fill={on ? brandColors.accent : brandColors.leaf} className="transition-[fill] duration-300" />
                <circle cx={19} cy={0} r={26} fill="transparent" />
              </g>
            </Link>
          );
        })}

        {(Object.keys(groupLayout) as ServiceGroup[]).map((g) => {
          const L = groupLayout[g];
          return (
            <g key={g} data-label>
              <circle cx={L.x} cy={L.y} r={7} fill={brandColors.forest} />
            </g>
          );
        })}
      </g>
    </svg>
  );
}
