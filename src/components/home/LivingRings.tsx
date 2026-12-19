"use client";

import { useEffect, useEffectEvent, useMemo, useRef } from "react";
import { brandColors } from "@/lib/brand";
import { IDLE_RINGS, PITH, buildRings, staticRingPaths } from "@/lib/rings";
import { useMotionPrefs } from "@/components/motion/MotionProvider";
import { createRingEngine, type EngineEvents, type RingEngine } from "./ring-engine";

const PULSES = 3;
const SPARKS = 8;
const BUGS = 6;
const FLOATERS = 6;

/**
 * The tree-ring cross-section behind the home page. Draws once with React;
 * the ring engine animates it and runs the game when motion is on.
 */
export function LivingRings({
  className,
  onReady,
  events,
}: {
  className?: string;
  onReady: (engine: RingEngine | null) => void;
  events: EngineEvents;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const { allowed } = useMotionPrefs();
  const data = useMemo(() => buildRings(), []);
  const still = useMemo(() => staticRingPaths(data), [data]);

  const hud = useEffectEvent((h: Parameters<EngineEvents["hud"]>[0]) => events.hud(h));
  const end = useEffectEvent((r: Parameters<EngineEvents["end"]>[0]) => events.end(r));
  const ready = useEffectEvent((e: RingEngine | null) => onReady(e));

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    svg.classList.add("is-live");
    if (!allowed) return;
    const engine = createRingEngine(svg, data, { hud: (h) => hud(h), end: (r) => end(r) });
    ready(engine);
    return () => {
      engine.destroy();
      ready(null);
      // Back to the still drawing.
      svg.querySelectorAll<SVGPathElement>("[data-ring]").forEach((el, i) => {
        if (still[i]) el.setAttribute("d", still[i]);
        el.style.opacity = i < IDLE_RINGS ? "" : "0";
        el.setAttribute("stroke-opacity", String(data[i].o));
        el.setAttribute("stroke-width", String(i === IDLE_RINGS - 1 ? 2.4 : data[i].w));
      });
      svg.querySelectorAll<SVGElement>("[data-pulse], [data-spark], [data-bug], [data-floater]").forEach((el) => (el.style.display = "none"));
      ["[data-crack]", "[data-pith]", "[data-world]"].forEach((s) => svg.querySelector(s)?.removeAttribute("transform"));
      svg.querySelector("[data-halo]")?.setAttribute("r", "30");
      svg.querySelector("[data-core]")?.setAttribute("r", "11");
    };
  }, [allowed, data, still]);

  const crack = `M${PITH.x + 20} ${PITH.y - 20} L${PITH.x + 1000} ${PITH.y - 1040} L${PITH.x + 1040} ${PITH.y - 1000} Z`;

  return (
    <svg ref={svgRef} viewBox="0 0 1040 1040" className={`growth-rings ${className ?? ""}`} aria-hidden fill="none" overflow="visible">
      <g data-world>
        {data.map((r, i) => (
          <path
            key={i}
            data-ring
            d={still[i] || undefined}
            stroke="currentColor"
            strokeWidth={i === IDLE_RINGS - 1 ? 2.4 : r.w}
            strokeOpacity={r.o}
            vectorEffect="non-scaling-stroke"
            style={i < IDLE_RINGS ? undefined : { opacity: 0 }}
          />
        ))}
        {Array.from({ length: PULSES }, (_, i) => (
          <path key={`p${i}`} data-pulse stroke={brandColors.accent} strokeWidth={1.8} vectorEffect="non-scaling-stroke" style={{ opacity: 0 }} />
        ))}
        {/* The check: a V-shaped crack from the pith to the bark at 45°, as in the logo. */}
        <path data-crack d={crack} fill="var(--color-paper)" />
        <g data-pith>
          <circle data-halo cx={PITH.x} cy={PITH.y} r={30} fill={brandColors.glow} fillOpacity={0.4} />
          <circle data-core cx={PITH.x} cy={PITH.y} r={11} fill={brandColors.accent} />
        </g>

        {/* Game pieces, drawn in screen pixels (the engine scales them). */}
        {Array.from({ length: SPARKS }, (_, i) => (
          <g key={`s${i}`} data-spark style={{ display: "none" }}>
            <circle r={26} fill={brandColors.glow} fillOpacity={0.35} />
            <circle
              data-timer
              r={16}
              stroke={brandColors.accent}
              strokeWidth={2}
              pathLength={1}
              strokeDasharray="1 1"
              strokeLinecap="round"
              transform="rotate(-90)"
            />
            <circle data-spark-core r={7} fill={brandColors.accent} />
          </g>
        ))}
        {Array.from({ length: BUGS }, (_, i) => (
          <g key={`b${i}`} data-bug style={{ display: "none" }}>
            <g stroke={brandColors.ink} strokeWidth={1.7} strokeLinecap="round">
              <g data-legs-a>
                <path d="M-5 -5 L-9 -13 M6 5 L10 13 M1 -6 L1 -14" />
              </g>
              <g data-legs-b>
                <path d="M-5 5 L-9 13 M6 -5 L10 -13 M1 6 L1 14" />
              </g>
              <path d="M13 -2 L19 -7 M13 2 L19 7" strokeWidth={1.3} />
            </g>
            <ellipse rx={10} ry={7.5} fill={brandColors.ink} />
            <circle cx={11} r={4.6} fill={brandColors.ink} />
            <path d="M-8 0 L6 0" stroke={brandColors.paper} strokeOpacity={0.35} strokeWidth={1} />
          </g>
        ))}
        {Array.from({ length: FLOATERS }, (_, i) => (
          <text key={`f${i}`} data-floater textAnchor="middle" className="font-sans font-medium" style={{ display: "none" }} />
        ))}
      </g>
    </svg>
  );
}
