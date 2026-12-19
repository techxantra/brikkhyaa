/**
 * Geometry of the living ecosystem tree, shared by every scene (home, the
 * services canopy, the about roots, service pages).
 *
 * One tree in a 1200 × 1000 box: ground at y = 700, trunk in the middle, six
 * capability branches above, four process roots below. Each scene shows a
 * crop of it, so the same branch is always in the same place.
 * Deterministic: computed once at import, identical on server and client.
 */
import { capabilities, stages, type CapabilityId, type StageId } from "@/content/ecosystem";
import { services } from "@/content/services";

export type Pt = { x: number; y: number };
type Cubic = readonly [Pt, Pt, Pt, Pt];

export const TREE_W = 1200;
export const TREE_H = 1000;
export const GROUND = 700;
export const TRUNK = { x: 600, top: 418, base: GROUND };

const f = (n: number) => Math.round(n * 10) / 10;
const p = (x: number, y: number): Pt => ({ x, y });
const add = (a: Pt, b: Pt, k = 1): Pt => p(a.x + b.x * k, a.y + b.y * k);
const norm = (v: Pt): Pt => {
  const l = Math.hypot(v.x, v.y) || 1;
  return p(v.x / l, v.y / l);
};

function at(c: Cubic, t: number): Pt {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, d = 3 * u * t * t, e = t * t * t;
  return p(a * c[0].x + b * c[1].x + d * c[2].x + e * c[3].x, a * c[0].y + b * c[1].y + d * c[2].y + e * c[3].y);
}

function tangent(c: Cubic, t: number): Pt {
  const u = 1 - t;
  return norm(
    p(
      3 * u * u * (c[1].x - c[0].x) + 6 * u * t * (c[2].x - c[1].x) + 3 * t * t * (c[3].x - c[2].x),
      3 * u * u * (c[1].y - c[0].y) + 6 * u * t * (c[2].y - c[1].y) + 3 * t * t * (c[3].y - c[2].y),
    ),
  );
}

const pt = (q: Pt) => `${f(q.x)} ${f(q.y)}`;
const cubicD = (c: Cubic) => `M${pt(c[0])}C${pt(c[1])} ${pt(c[2])} ${pt(c[3])}`;

/** A filled, tapering shape around a curve: branches, roots and the trunk. */
function ribbon(c: Cubic, w0: number, w1: number, steps = 30) {
  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const q = at(c, t);
    const tg = tangent(c, t);
    const n = p(-tg.y, tg.x);
    const w = (w0 + (w1 - w0) * Math.pow(t, 0.75)) / 2;
    left.push(add(q, n, w));
    right.push(add(q, n, -w));
  }
  const tip = add(c[3], tangent(c, 1), w1 * 0.6);
  return `M${left.map(pt).join("L")}L${pt(tip)}L${right.reverse().map(pt).join("L")}Z`;
}

/** An open line running along a curve at a fraction of its width (bark grain). */
function grain(c: Cubic, w0: number, w1: number, k: number, from = 0.04, to = 0.96, steps = 18) {
  const out: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = from + ((to - from) * i) / steps;
    const q = at(c, t);
    const tg = tangent(c, t);
    const w = (w0 + (w1 - w0) * Math.pow(t, 0.75)) / 2;
    out.push(add(q, p(-tg.y, tg.x), w * k));
  }
  return `M${out.map(pt).join("L")}`;
}

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// ── Trunk ──────────────────────────────────────────────────────────────────

const trunkCurve: Cubic = [p(TRUNK.x, GROUND + 14), p(592, 612), p(610, 516), p(TRUNK.x, TRUNK.top)];

export const trunk = {
  shape: ribbon(trunkCurve, 66, 30),
  spine: cubicD(trunkCurve),
  grain: [-0.55, -0.18, 0.22, 0.58].map((k) => grain(trunkCurve, 66, 30, k)),
  /** Where the trunk hotspot sits. */
  center: at(trunkCurve, 0.42),
};

// ── Branches (capabilities) ────────────────────────────────────────────────

/** Six slots, left to right. Capability order comes from content/ecosystem.ts. */
const branchSlots: { base: Pt; tip: Pt }[] = [
  { base: p(588, 552), tip: p(150, 372) },
  { base: p(591, 490), tip: p(282, 178) },
  { base: p(596, 438), tip: p(508, 66) },
  { base: p(604, 438), tip: p(712, 74) },
  { base: p(609, 490), tip: p(924, 182) },
  { base: p(612, 552), tip: p(1050, 372) },
];

export type LeafGeo = {
  slug: string;
  /** Where the leaf's stalk meets it. */
  x: number;
  y: number;
  /** Direction the leaf points, in degrees. */
  angle: number;
  /** Middle of the leaf (hotspots are centred here). */
  cx: number;
  cy: number;
  twig: string;
  fruit: Pt;
};

export type DecorLeaf = { x: number; y: number; angle: number; scale: number; o: number };

export type BranchGeo = {
  id: CapabilityId;
  index: number;
  base: Pt;
  tip: Pt;
  shape: string;
  spine: string;
  /** From the ground up the trunk and out to the tip: the path sap pulses follow. */
  flow: string;
  label: Pt & { side: "left" | "right" | "center" };
  leaves: LeafGeo[];
  twigs: string[];
  decor: DecorLeaf[];
};

const LEAF_T: Record<number, number[]> = { 1: [0.72], 2: [0.56, 0.84], 3: [0.44, 0.66, 0.88] };

function buildBranch(id: CapabilityId, index: number): BranchGeo {
  const { base, tip } = branchSlots[index];
  const dx = tip.x - base.x;
  const dy = base.y - tip.y;
  const c: Cubic = [base, p(base.x + dx * 0.1, base.y - dy * 0.52), p(base.x + dx * 0.56, tip.y + dy * 0.2), tip];
  const rand = seeded(31 + index * 17);
  // "Above the branch" flips with the side of the tree.
  const up = index < 3 ? 1 : -1;

  const mine = services.filter((s) => s.capability === id);
  const ts = LEAF_T[Math.min(3, Math.max(1, mine.length))] ?? LEAF_T[3];
  const leaves: LeafGeo[] = mine.map((s, i) => {
    const t = ts[i] ?? 0.5 + i * 0.12;
    const q = at(c, t);
    const tg = tangent(c, t);
    const n = p(-tg.y, tg.x);
    const side = (i % 2 === 0 ? 1 : -1) * up;
    const dir = norm(add(p(n.x * side, n.y * side), tg, 0.55));
    const end = add(q, dir, 30);
    const ctrl = add(add(q, n, 14 * side), tg, 12);
    const center = add(end, dir, 28);
    return {
      slug: s.slug,
      x: f(end.x),
      y: f(end.y),
      angle: f((Math.atan2(dir.y, dir.x) * 180) / Math.PI),
      cx: f(center.x),
      cy: f(center.y),
      twig: `M${pt(q)}Q${pt(ctrl)} ${pt(end)}`,
      fruit: p(f(q.x + dir.x * 12), f(q.y + dir.y * 12 + 13)),
    };
  });

  // Decorative twigs and foliage so the canopy reads as a tree, not a diagram.
  const twigs: string[] = [];
  const decor: DecorLeaf[] = [];
  [0.3, 0.62, 0.95].forEach((t, k) => {
    const q = at(c, t);
    const tg = tangent(c, t);
    const n = p(-tg.y, tg.x);
    const side = (k % 2 === 0 ? -1 : 1) * up;
    const len = 34 + rand() * 26;
    const dir = norm(add(p(n.x * side, n.y * side), tg, 0.9));
    const end = add(q, dir, len);
    twigs.push(`M${pt(q)}Q${pt(add(q, tg, len * 0.5))} ${pt(end)}`);
    for (let j = 0; j < 2; j++) {
      const a = (Math.atan2(dir.y, dir.x) * 180) / Math.PI + (j ? 32 : -28) + (rand() - 0.5) * 16;
      decor.push({ x: f(end.x), y: f(end.y), angle: f(a), scale: f(0.42 + rand() * 0.22), o: f(0.3 + rand() * 0.25) });
    }
  });
  for (let j = 0; j < 6; j++) {
    const t = 0.22 + rand() * 0.72;
    const q = at(c, t);
    const tg = tangent(c, t);
    const n = p(-tg.y, tg.x);
    const side = rand() > 0.35 ? up : -up;
    const a = (Math.atan2(n.y * side + tg.y * 0.7, n.x * side + tg.x * 0.7) * 180) / Math.PI;
    decor.push({ x: f(q.x), y: f(q.y), angle: f(a + (rand() - 0.5) * 30), scale: f(0.36 + rand() * 0.2), o: f(0.22 + rand() * 0.22) });
  }

  const out = norm(p(tip.x - TRUNK.x, tip.y - (TRUNK.top + 40)));
  const lp = add(tip, out, 30);
  return {
    id,
    index,
    base,
    tip,
    shape: ribbon(c, 22, 3.2),
    spine: cubicD(c),
    flow: `M${TRUNK.x} ${GROUND}L${pt(base)}C${pt(c[1])} ${pt(c[2])} ${pt(c[3])}`,
    label: { x: f(lp.x), y: f(lp.y), side: Math.abs(out.x) < 0.3 ? "center" : out.x < 0 ? "left" : "right" },
    leaves,
    twigs,
    decor,
  };
}

export const branches: BranchGeo[] = capabilities.map((c, i) => buildBranch(c.id, i));

export function getBranch(id: string) {
  return branches.find((b) => b.id === id);
}

/** Which branch a service grows on, and its leaf. */
export function leafFor(slug: string) {
  for (const b of branches) {
    const leaf = b.leaves.find((l) => l.slug === slug);
    if (leaf) return { branch: b, leaf };
  }
  return undefined;
}

// ── Roots (process stages) ─────────────────────────────────────────────────

const rootSlots: { base: Pt; tip: Pt }[] = [
  { base: p(582, 706), tip: p(168, 922) },
  { base: p(594, 712), tip: p(432, 972) },
  { base: p(606, 712), tip: p(768, 972) },
  { base: p(618, 706), tip: p(1032, 922) },
];

export type RootGeo = {
  id: StageId;
  index: number;
  tip: Pt;
  shape: string;
  spine: string;
  /** From the root tip up into the trunk: nutrients flowing in. */
  flow: string;
  rootlets: string[];
};

function buildRoot(id: StageId, index: number): RootGeo {
  const { base, tip } = rootSlots[index];
  const dx = tip.x - base.x;
  const dy = tip.y - base.y;
  const c: Cubic = [base, p(base.x + dx * 0.12, base.y + dy * 0.55), p(base.x + dx * 0.62, tip.y - dy * 0.28), tip];
  const rand = seeded(97 + index * 11);
  const rootlets = [0.32, 0.55, 0.78].map((t, k) => {
    const q = at(c, t);
    const tg = tangent(c, t);
    const n = p(-tg.y, tg.x);
    const side = k % 2 === 0 ? 1 : -1;
    const len = 38 + rand() * 34;
    const end = add(add(q, n, side * len * 0.7), p(0, 1), len * 0.75);
    return `M${pt(q)}Q${pt(add(q, n, side * len * 0.55))} ${pt(end)}`;
  });
  return {
    id,
    index,
    tip,
    shape: ribbon(c, 26, 3),
    spine: cubicD(c),
    flow: `M${pt(tip)}C${pt(c[2])} ${pt(c[1])} ${pt(base)}L${TRUNK.x} ${TRUNK.top + 30}`,
    rootlets,
  };
}

export const roots: RootGeo[] = stages.map((s, i) => buildRoot(s.id, i));

// ── Crops & overlay positions ──────────────────────────────────────────────

export type Crop = { x: number; y: number; w: number; h: number };

export const crops = {
  home: { x: 30, y: 24, w: 1140, h: 900 },
  canopy: { x: 70, y: 22, w: 1060, h: 700 },
  roots: { x: 100, y: 668, w: 1000, h: 330 },
} satisfies Record<string, Crop>;

export const viewBox = (c: Crop) => `${c.x} ${c.y} ${c.w} ${c.h}`;

/** Position of a tree point inside a crop, as CSS percentages for HTML overlays. */
export function place(q: Pt, c: Crop) {
  return { left: `${(((q.x - c.x) / c.w) * 100).toFixed(3)}%`, top: `${(((q.y - c.y) / c.h) * 100).toFixed(3)}%` };
}

/** Leaf outline, base at the origin, pointing along +x. */
export function leafPath(len = 46, width = 17) {
  const w = width / 2;
  return `M0 0C${f(len * 0.22)} ${-w} ${f(len * 0.68)} ${-w * 1.08} ${len} 0C${f(len * 0.68)} ${w * 1.08} ${f(len * 0.22)} ${w} 0 0Z`;
}
