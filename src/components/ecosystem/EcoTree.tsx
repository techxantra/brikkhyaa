"use client";

import { useId, useRef, type CSSProperties } from "react";
import { useMotionPrefs } from "@/components/motion/MotionProvider";
import type { CapabilityId, StageId } from "@/content/ecosystem";
import { cn } from "@/lib/cn";
import { GROUND, TRUNK, branches, leafPath, roots, trunk, viewBox, type Crop } from "@/lib/tree";
import { useTreeLife } from "./useTreeLife";

/**
 * The living ecosystem tree, drawn once as SVG. Purely visual (aria-hidden):
 * every interactive part is an HTML control laid over it by the scene, so
 * keyboard, touch and screen readers get real buttons and links.
 */

export type Tone = "dark" | "light";

const palette = {
  dark: {
    trunkTop: "#1C8442",
    trunkBottom: "#0E3F23",
    branch: "#1C8442",
    grain: "rgb(255 255 255 / 0.07)",
    spine: "#5EE0CF",
    spineO: 0.32,
    leaf: "#2BB24C",
    core: "#7FF0E0",
    node: "#0B1F17",
    ring: "#14B8A6",
    root: "#1C8442",
    ground: "#5EE0CF",
    fruit: "#7FF0E0",
    pulse: "#7FF0E0",
  },
  light: {
    trunkTop: "#1C8442",
    trunkBottom: "#14592F",
    branch: "#1C8442",
    grain: "rgb(255 255 255 / 0.12)",
    spine: "#14B8A6",
    spineO: 0.5,
    leaf: "#2BB24C",
    core: "#14B8A6",
    node: "#FFFFFF",
    ring: "#0B7A72",
    root: "#1C8442",
    ground: "#1C8442",
    fruit: "#14B8A6",
    pulse: "#14B8A6",
  },
} as const;

export type EcoTreeProps = {
  crop: Crop;
  tone?: Tone;
  className?: string;
  style?: CSSProperties;
  /** Draw the canopy (trunk, branches, leaves) and/or the roots. */
  canopy?: boolean;
  rootsVisible?: boolean;
  /** Soft glow and growth rings behind the canopy. */
  backdrop?: boolean;
  /** Highlight one branch and quiet the others. */
  activeBranch?: CapabilityId | null;
  activeLeaf?: string | null;
  /** Services the visitor has discovered: their leaves fill in and bear fruit. */
  discovered?: readonly string[];
  /** Draw undiscovered leaves as outlines. */
  outlineUndiscovered?: boolean;
  activeRoot?: StageId | null;
  /** Sway, parallax and cursor reactions. */
  life?: boolean;
  /** Sap pulses travelling through the tree. */
  pulses?: boolean;
  /** Without the canopy: still draw the base of the trunk (About roots). */
  trunkStub?: boolean;
};

export function EcoTree({
  crop,
  tone = "light",
  className,
  style,
  canopy = true,
  rootsVisible = false,
  backdrop = false,
  activeBranch = null,
  activeLeaf = null,
  discovered = [],
  outlineUndiscovered = false,
  activeRoot = null,
  life = true,
  pulses = true,
  trunkStub = false,
}: EcoTreeProps) {
  const ref = useRef<SVGSVGElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { allowed } = useMotionPrefs();
  const c = palette[tone];
  const animate = allowed && pulses;
  useTreeLife(ref, allowed && life);

  const found = new Set(discovered);

  return (
    <svg
      ref={ref}
      viewBox={viewBox(crop)}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden
      className={cn("eco-tree overflow-visible", className)}
      style={style}
      fill="none"
    >
      <defs>
        <linearGradient id={`trunk-${uid}`} x1="0" y1={GROUND + 14} x2="0" y2={TRUNK.top} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={c.trunkBottom} />
          <stop offset="1" stopColor={c.trunkTop} />
        </linearGradient>
        <radialGradient id={`glow-${uid}`} cx="600" cy="300" r="560" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#14B8A6" stopOpacity={tone === "dark" ? 0.2 : 0.1} />
          <stop offset="0.55" stopColor="#1C8442" stopOpacity={tone === "dark" ? 0.07 : 0.04} />
          <stop offset="1" stopColor="#1C8442" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`node-${uid}`}>
          <stop offset="0" stopColor={c.ring} stopOpacity="0.55" />
          <stop offset="1" stopColor={c.ring} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`ground-${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor={c.ground} stopOpacity="0" />
          <stop offset="0.5" stopColor={c.ground} stopOpacity={tone === "dark" ? 0.55 : 0.35} />
          <stop offset="1" stopColor={c.ground} stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`soil-${uid}`} cx="600" cy={GROUND} r="560" gradientTransform={`translate(0 ${GROUND}) scale(1 0.55) translate(0 ${-GROUND})`} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#14B8A6" stopOpacity={tone === "dark" ? 0.09 : 0.06} />
          <stop offset="1" stopColor="#14B8A6" stopOpacity="0" />
        </radialGradient>
      </defs>

      {backdrop && (
        <g data-backdrop>
          {tone === "dark" && <circle cx="600" cy="300" r="560" fill={`url(#glow-${uid})`} />}
          {/* Off-centre growth rings, as in the logo. */}
          {[150, 230, 320, 420, 530].map((r, i) => (
            <circle
              key={r}
              cx={600 - i * 9}
              cy={330 - i * 7}
              r={r}
              stroke={tone === "dark" ? "#FFFFFF" : "#0B1F17"}
              strokeOpacity={0.045 - i * 0.004}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </g>
      )}

      {rootsVisible && (
        <g data-roots>
          {tone === "dark" && <path d={`M40 ${GROUND}A560 310 0 0 0 1160 ${GROUND}Z`} fill={`url(#soil-${uid})`} />}
          {roots.map((r) => {
            const on = activeRoot === r.id;
            const dim = activeRoot && !on;
            return (
              <g key={r.id} className="transition-opacity duration-700" style={{ opacity: dim ? 0.38 : 1 }}>
                <g stroke={on ? c.ring : c.root} strokeLinecap="round" strokeOpacity={0.55}>
                  {r.rootlets.map((d) => (
                    <path key={d} d={d} strokeWidth={2} vectorEffect="non-scaling-stroke" />
                  ))}
                </g>
                <path d={r.shape} fill={on ? c.ring : c.root} fillOpacity={on ? 0.95 : 0.78} className="transition-[fill,fill-opacity] duration-500" />
                <path d={r.spine} stroke={c.spine} strokeOpacity={on ? 0.9 : c.spineO} strokeWidth={on ? 1.6 : 1} vectorEffect="non-scaling-stroke" />
                {animate && (
                  <Pulse d={r.flow} color={c.pulse} dur={on ? 2.6 : 6.5} delay={r.index * 1.4 + (on ? 0 : 1)} />
                )}
                <circle cx={r.tip.x} cy={r.tip.y} r={on ? 30 : 22} fill={`url(#node-${uid})`} className="transition-[r] duration-500" />
                <circle cx={r.tip.x} cy={r.tip.y} r={7} fill={c.node} stroke={c.ring} strokeWidth={2} vectorEffect="non-scaling-stroke" />
                <circle cx={r.tip.x} cy={r.tip.y} r={3} fill={c.core} />
              </g>
            );
          })}
        </g>
      )}

      {!canopy && trunkStub && <path d={trunk.shape} fill={`url(#trunk-${uid})`} />}

      <line x1={40} x2={1160} y1={GROUND} y2={GROUND} stroke={`url(#ground-${uid})`} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />

      {canopy && (
        <g data-canopy>
          <path d={trunk.shape} fill={`url(#trunk-${uid})`} />
          <g stroke={c.grain} strokeWidth={1.2} strokeLinecap="round">
            {trunk.grain.map((d) => (
              <path key={d} d={d} vectorEffect="non-scaling-stroke" />
            ))}
          </g>
          <path d={trunk.spine} stroke={c.spine} strokeOpacity={c.spineO} strokeWidth={1} vectorEffect="non-scaling-stroke" />

          {branches.map((b) => {
            const on = activeBranch === b.id;
            const quiet = !!activeBranch && !on;
            return (
              <g key={b.id} className="transition-opacity duration-700" style={{ opacity: quiet ? 0.3 : 1 }}>
                <g data-branch data-bx={b.base.x} data-by={b.base.y} data-tx={b.tip.x} data-ty={b.tip.y} data-i={b.index}>
                  <g stroke={c.branch} strokeLinecap="round" strokeWidth={2.2} vectorEffect="non-scaling-stroke">
                    {b.twigs.map((d) => (
                      <path key={d} d={d} vectorEffect="non-scaling-stroke" />
                    ))}
                    {b.leaves.map((l) => (
                      <path key={l.slug} d={l.twig} vectorEffect="non-scaling-stroke" />
                    ))}
                  </g>
                  <path d={b.shape} fill={c.branch} />
                  <path
                    d={b.spine}
                    stroke={c.spine}
                    strokeOpacity={on ? 0.95 : c.spineO}
                    strokeWidth={on ? 1.8 : 1}
                    vectorEffect="non-scaling-stroke"
                    className="transition-[stroke-opacity] duration-500"
                  />

                  {b.decor.map((d, i) => (
                    <path
                      key={i}
                      d={leafPath(46 * d.scale, 17 * d.scale)}
                      transform={`translate(${d.x} ${d.y}) rotate(${d.angle})`}
                      fill={c.leaf}
                      fillOpacity={d.o}
                    />
                  ))}

                  {b.leaves.map((l) => {
                    const lit = activeLeaf === l.slug;
                    const known = !outlineUndiscovered || found.has(l.slug);
                    return (
                      <g key={l.slug} data-leaf data-x={l.x} data-y={l.y} data-a={l.angle} transform={`translate(${l.x} ${l.y}) rotate(${l.angle})`}>
                        <g className="eco-leaf" data-lit={lit ? "" : undefined}>
                          <circle cx={28} cy={0} r={34} fill={`url(#node-${uid})`} className="eco-leaf-glow" />
                          <path
                            d={leafPath(56, 21)}
                            fill={lit ? c.core : c.leaf}
                            fillOpacity={known || lit ? 0.95 : 0.1}
                            stroke={lit ? c.core : known ? c.leaf : c.spine}
                            strokeOpacity={known ? 0 : 0.9}
                            strokeWidth={1.4}
                            vectorEffect="non-scaling-stroke"
                            className="transition-[fill,fill-opacity,stroke-opacity] duration-500"
                          />
                          <path d="M3 0L49 0" stroke={known ? (tone === "dark" ? "#0B1F17" : "#FFFFFF") : c.spine} strokeOpacity={known ? 0.35 : 0.55} strokeWidth={1} vectorEffect="non-scaling-stroke" />
                          <circle r={2.6} fill={c.core} />
                        </g>
                      </g>
                    );
                  })}

                  {b.leaves
                    .filter((l) => found.has(l.slug))
                    .map((l) => (
                      <g key={`fruit-${l.slug}`} className="eco-fruit" style={{ transformOrigin: `${l.fruit.x}px ${l.fruit.y}px` }}>
                        <circle cx={l.fruit.x} cy={l.fruit.y} r={12} fill={`url(#node-${uid})`} />
                        <circle cx={l.fruit.x} cy={l.fruit.y} r={5.5} fill={c.fruit} />
                      </g>
                    ))}

                  <g data-node>
                    <circle data-node-halo cx={b.tip.x} cy={b.tip.y} r={on ? 40 : 28} fill={`url(#node-${uid})`} />
                    <circle
                      cx={b.tip.x}
                      cy={b.tip.y}
                      r={16}
                      stroke={c.ring}
                      strokeOpacity={on ? 0.9 : 0.45}
                      strokeWidth={1.2}
                      strokeDasharray="2 5"
                      vectorEffect="non-scaling-stroke"
                      className="eco-ticks"
                      style={{ transformOrigin: `${b.tip.x}px ${b.tip.y}px` }}
                    />
                    <circle cx={b.tip.x} cy={b.tip.y} r={8.5} fill={c.node} stroke={c.ring} strokeWidth={2} vectorEffect="non-scaling-stroke" />
                    <circle cx={b.tip.x} cy={b.tip.y} r={on ? 4.6 : 3.4} fill={c.core} />
                  </g>
                </g>
                {animate && <Pulse d={b.flow} color={c.pulse} dur={on ? 3 : 7.5} delay={b.index * 1.15} />}
              </g>
            );
          })}

        </g>
      )}
    </svg>
  );
}

/** A glowing drop travelling along a path, then resting before it repeats. */
function Pulse({ d, color, dur, delay }: { d: string; color: string; dur: number; delay: number }) {
  const style = { "--dur": `${dur}s`, "--delay": `${delay}s` } as CSSProperties;
  return (
    <g style={style}>
      <path d={d} pathLength={1} className="flow-pulse" stroke={color} strokeOpacity={0.28} strokeWidth={7} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <path d={d} pathLength={1} className="flow-pulse" stroke={color} strokeWidth={2.2} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </g>
  );
}
