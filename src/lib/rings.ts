/**
 * Geometry for the tree-ring cross-section on the home page: the same
 * visual language as the logo (off-centre rings around a teal pith).
 */

export type Wave = [amp: number, k: number, phase: number];
export type Ring = { cx: number; cy: number; r: number; waves: Wave[]; w: number; o: number; drift: number };
export type Pt = [number, number];

/** The pith (heart) of the tree in SVG units; the viewBox is 0 0 1040 1040. */
export const PITH = { x: 520, y: 520 };
/** Rings shown when nobody is playing. */
export const IDLE_RINGS = 15;
/** Rings built in total, so a good game can grow past the idle size. */
export const MAX_RINGS = 24;

const STEPS = 72;

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function buildRings(count = MAX_RINGS): Ring[] {
  const rand = seeded(7);
  const out: Ring[] = [];
  let r = 18;
  for (let i = 0; i < count; i++) {
    // Rings get wider apart outward, unevenly, like real growth years.
    r += 16 + rand() * 22 + i * 1.6;
    // The centre drifts up-left as the tree grows (more light on that side).
    const cx = PITH.x - i * 9.5 - rand() * 4;
    const cy = PITH.y - i * 7.5 - rand() * 4;
    const waves: Wave[] = [
      [0.012 + rand() * 0.014, 3, rand() * 6],
      [0.006 + rand() * 0.01, 5, rand() * 6],
      [0.004 + rand() * 0.006, 9, rand() * 6],
    ];
    out.push({
      cx,
      cy,
      r,
      waves,
      w: 0.9 + rand() * 0.7,
      o: 0.25 + Math.min(1, i / IDLE_RINGS) * 0.6,
      drift: (0.08 + rand() * 0.1) * (i % 2 ? 1 : -1),
    });
  }
  return out;
}

/** Points around one ring. `time` shifts the wave phases so the wood breathes. */
export function ringPoints(cx: number, cy: number, r: number, waves: Wave[], time = 0, drift = 0): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < STEPS; i++) {
    const t = (i / STEPS) * Math.PI * 2;
    let rr = r;
    for (let w = 0; w < waves.length; w++) {
      const [amp, k, ph] = waves[w];
      rr += r * amp * Math.sin(k * t + ph + time * drift * (w + 1));
    }
    pts.push([cx + rr * Math.cos(t), cy + rr * Math.sin(t)]);
  }
  return pts;
}

/** Smooth closed path through the points (Catmull-Rom as cubic Béziers). */
export function toPath(pts: Pt[]) {
  const n = pts.length;
  const f = (v: number) => Math.round(v * 10) / 10;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + "Z";
}

/** The still drawing: used for the first paint and when motion is off. */
export function staticRingPaths(rings: Ring[]) {
  return rings.map((r, i) => (i < IDLE_RINGS ? toPath(ringPoints(r.cx, r.cy, r.r, r.waves)) : ""));
}

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const easeOutCubic = (v: number) => 1 - Math.pow(1 - v, 3);
export const easeInCubic = (v: number) => v * v * v;
export const easeOutBack = (v: number) => 1 + 2.4 * Math.pow(v - 1, 3) + 1.4 * Math.pow(v - 1, 2);
export const easeOutExpo = (v: number) => (v >= 1 ? 1 : 1 - Math.pow(2, -10 * v));
