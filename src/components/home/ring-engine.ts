import {
  IDLE_RINGS,
  PITH,
  clamp01,
  easeInCubic,
  easeOutBack,
  easeOutCubic,
  easeOutExpo,
  ringPoints,
  toPath,
  type Pt,
  type Ring,
} from "@/lib/rings";

/**
 * Drives the living tree rings on the home page, and the "Grow the tree"
 * game played on top of them. Plain DOM work in one animation loop: React
 * only renders the elements once and listens for HUD updates.
 *
 * Idle: rings grow in from the pith, breathe, bend around the cursor (a knot
 * in the grain), and a teal growth pulse travels outward every few seconds.
 *
 * Game (30s): the trunk shrinks to a sapling. Catch the drops of light to
 * connect a capability and grow rings; stop faults before they reach the
 * core, or the tree loses a ring. Quick catches build a combo; rare suns grow two rings.
 */

export type GameHud = { time: number; rings: number; score: number; mult: number; countdown: number | null };
export type GameResult = { score: number; rings: number; caught: number; squashed: number; connected: string[] };
export type EngineEvents = { hud: (h: GameHud) => void; end: (r: GameResult) => void };
export type FloaterText = { light: (label: string, points: number) => string; sun: (points: number) => string; squash: (points: number) => string; bite: string };

export type RingEngine = {
  startGame: (field: HTMLElement, labels: string[], text: FloaterText) => void;
  quitGame: () => void;
  destroy: () => void;
};

export const GAME_SECONDS = 30;
const READY_SECONDS = 2.4;
const START_RINGS = 3;
const PULSE_SLOTS = 3;
/** The first rings cost one catch each; after that every ring costs two. */
const EASY_RINGS = 8;
const ringsFor = (growthPoints: number, max: number) => {
  const g = growthPoints;
  const grown = g <= EASY_RINGS ? g : EASY_RINGS + Math.floor((g - EASY_RINGS) / 2);
  return Math.max(1, Math.min(max, START_RINGS + grown));
};

type Mode = "idle" | "ready" | "play" | "over";
type Spark = { slot: number; x: number; y: number; born: number; life: number; sun: boolean; label: string; state: "live" | "caught" | "fade"; t: number; fx: number; fy: number };
type Bug = { slot: number; sx: number; sy: number; x: number; y: number; born: number; dur: number; angle: number; state: "crawl" | "squashed" | "bit"; t: number };
type Floater = { slot: number; x: number; y: number; born: number };

export function createRingEngine(svg: SVGSVGElement, data: Ring[], events: EngineEvents): RingEngine {
  const $ = <T extends Element>(sel: string) => Array.from(svg.querySelectorAll<T>(sel));
  const ringEls = $<SVGPathElement>("[data-ring]");
  const pulseEls = $<SVGPathElement>("[data-pulse]");
  const sparkEls = $<SVGGElement>("[data-spark]");
  const bugEls = $<SVGGElement>("[data-bug]");
  const floatEls = $<SVGTextElement>("[data-floater]");
  const world = svg.querySelector<SVGGElement>("[data-world]");
  const crackEl = svg.querySelector<SVGPathElement>("[data-crack]");
  const pithEl = svg.querySelector<SVGGElement>("[data-pith]");
  const haloEl = svg.querySelector<SVGCircleElement>("[data-halo]");
  const coreEl = svg.querySelector<SVGCircleElement>("[data-core]");

  const n = data.length;
  const growth = data.map(() => 0);
  const curR = data.map(() => 0);
  const curX = data.map(() => PITH.x);
  const curY = data.map(() => PITH.y);
  let target = IDLE_RINGS;

  const start = performance.now();
  let last = start;
  let time = 0;
  let raf = 0;
  let visible = true;

  // Cursor "knot": the grain bends around the pointer.
  const pointer = { cx: 0, cy: 0, has: false };
  const knot = { x: PITH.x, y: PITH.y, strength: 0, target: 0 };
  const ripples: { x: number; y: number; born: number }[] = [];
  const pulses: { born: number }[] = [];
  let nextPulse = 3.2;
  let shake = 0;

  // Game state.
  let mode: Mode = "idle";
  let field: HTMLElement | null = null;
  let labels: string[] = [];
  let text: FloaterText | null = null;
  let gameT = 0;
  let readyT = 0;
  let score = 0;
  let streak = 0;
  let caught = 0;
  const connected = new Set<string>();
  let squashed = 0;
  let growthPoints = 0;
  let nextSpark = 0;
  let nextBug = 0;
  let sparks: Spark[] = [];
  let bugs: Bug[] = [];
  let floaters: Floater[] = [];
  let lastHud = "";

  const mult = () => Math.min(4, 1 + Math.floor(streak / 4));
  const pxPerUnit = () => svg.getScreenCTM()?.a || 1;

  const toSvg = (clientX: number, clientY: number): Pt | null => {
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const p = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
    return [p.x, p.y];
  };

  const freeSlot = (used: { slot: number }[], size: number) => {
    for (let i = 0; i < size; i++) if (!used.some((u) => u.slot === i)) return i;
    return -1;
  };

  const firePulse = () => {
    pulses.push({ born: time });
    if (pulses.length > PULSE_SLOTS) pulses.shift();
  };

  const float = (x: number, y: number, label: string, tone: "good" | "bad" | "sun") => {
    let slot = freeSlot(floaters, floatEls.length);
    if (slot < 0) {
      slot = floaters[0].slot;
      floaters.shift();
    }
    const el = floatEls[slot];
    el.textContent = label;
    el.setAttribute("fill", tone === "bad" ? "#B4432F" : tone === "sun" ? "#1C8442" : "#0B7A72");
    floaters.push({ slot, x, y, born: time });
  };

  const emitHud = (countdown: number | null) => {
    const h: GameHud = {
      time: Math.max(0, Math.ceil((GAME_SECONDS - gameT) * 10) / 10),
      rings: target,
      score,
      mult: mult(),
      countdown,
    };
    const key = `${h.time}|${h.rings}|${h.score}|${h.mult}|${h.countdown}`;
    if (key !== lastHud) {
      lastHud = key;
      events.hud(h);
    }
  };

  /** The playing field, in SVG units. */
  const fieldBox = () => {
    if (!field) return null;
    const r = field.getBoundingClientRect();
    const a = toSvg(r.left, r.top);
    const b = toSvg(r.right, r.bottom);
    if (!a || !b) return null;
    return { x0: a[0], y0: a[1], x1: b[0], y1: b[1] };
  };

  const spawnSpark = () => {
    const box = fieldBox();
    const slot = freeSlot(sparks, sparkEls.length);
    if (!box || slot < 0) return;
    const pad = 36 / pxPerUnit();
    for (let tries = 0; tries < 16; tries++) {
      const x = box.x0 + pad + Math.random() * (box.x1 - box.x0 - pad * 2);
      const y = box.y0 + pad + Math.random() * (box.y1 - box.y0 - pad * 2);
      if (Math.hypot(x - PITH.x, y - PITH.y) < 80) continue;
      if (sparks.some((s) => Math.hypot(s.x - x, s.y - y) < 110)) continue;
      const p = gameT / GAME_SECONDS;
      const sun = Math.random() < 0.1;
      sparks.push({
        slot,
        x,
        y,
        born: gameT,
        life: (2.7 - p * 1.2) * (sun ? 0.75 : 1),
        sun,
        label: labels[Math.floor(Math.random() * labels.length)] ?? "",
        state: "live",
        t: 0,
        fx: x,
        fy: y,
      });
      return;
    }
  };

  const spawnBug = () => {
    const box = fieldBox();
    const slot = freeSlot(bugs, bugEls.length);
    if (!box || slot < 0) return;
    // Bugs start at the bark (the outermost grown ring) and crawl to the heart.
    let outer = 0;
    for (let i = 0; i < n; i++) if (growth[i] > 0.5) outer = curR[i];
    const radius = Math.max(260, outer + 30);
    const inField = (x: number, y: number) => x > box.x0 && x < box.x1 && y > box.y0 && y < box.y1;
    let sx = 0, sy = 0, found = false;
    for (let tries = 0; tries < 24 && !found; tries++) {
      const a = Math.random() * Math.PI * 2;
      const rr = radius * (1 - tries * 0.03);
      sx = PITH.x + Math.cos(a) * rr;
      sy = PITH.y + Math.sin(a) * rr;
      found = inField(sx, sy);
    }
    if (!found) return;
    const p = gameT / GAME_SECONDS;
    bugs.push({ slot, sx, sy, x: sx, y: sy, born: gameT, dur: 7 - p * 2.6, angle: Math.atan2(PITH.y - sy, PITH.x - sx), state: "crawl", t: 0 });
  };

  const clearEntities = () => {
    sparks = [];
    bugs = [];
    floaters = [];
    sparkEls.forEach((el) => (el.style.display = "none"));
    bugEls.forEach((el) => (el.style.display = "none"));
    floatEls.forEach((el) => (el.style.display = "none"));
  };

  // ---------------------------------------------------------------- input

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    pointer.cx = e.clientX;
    pointer.cy = e.clientY;
    pointer.has = true;
    knot.target = mode === "play" ? 0.55 : 1;
  };
  const onLeave = () => (knot.target = 0);

  const onDown = (e: PointerEvent) => {
    const el = e.target as Element | null;
    if (el?.closest("a, button, input, select, textarea, label, [role='button'], [data-game-ui]")) return;
    const p = toSvg(e.clientX, e.clientY);
    if (!p) return;
    ripples.push({ x: p[0], y: p[1], born: time });
    if (ripples.length > 4) ripples.shift();

    if (mode !== "play") {
      if (mode === "idle") firePulse();
      return;
    }
    const unit = pxPerUnit();
    const hitSpark = 44 / unit;
    const hitBug = 48 / unit;
    let best: { kind: "spark" | "bug"; i: number; d: number } | null = null;
    sparks.forEach((s, i) => {
      if (s.state !== "live") return;
      const d = Math.hypot(s.x - p[0], s.y - p[1]);
      if (d < hitSpark && (!best || d < best.d)) best = { kind: "spark", i, d };
    });
    bugs.forEach((b, i) => {
      if (b.state !== "crawl") return;
      const d = Math.hypot(b.x - p[0], b.y - p[1]);
      if (d < hitBug && (!best || d < best.d)) best = { kind: "bug", i, d };
    });
    const hit = best as { kind: "spark" | "bug"; i: number; d: number } | null;
    if (!hit) return;
    if (hit.kind === "spark") {
      const s = sparks[hit.i];
      streak++;
      caught++;
      if (s.label) connected.add(s.label);
      const pts = (s.sun ? 30 : 10) * mult();
      score += pts;
      s.state = "caught";
      s.t = 0;
      s.fx = s.x;
      s.fy = s.y;
      if (text) float(s.x, s.y, s.sun ? text.sun(pts) : text.light(s.label, pts), s.sun ? "sun" : "good");
    } else {
      const b = bugs[hit.i];
      squashed++;
      score += 15;
      b.state = "squashed";
      b.t = 0;
      if (text) float(b.x, b.y, text.squash(15), "good");
    }
  };

  // ---------------------------------------------------------------- frame

  const deform = (pts: Pt[]) => {
    const k = knot.strength;
    for (const p of pts) {
      if (k > 0.001) {
        const dx = p[0] - knot.x, dy = p[1] - knot.y;
        const d = Math.hypot(dx, dy) || 1;
        const push = 34 * k * Math.exp(-(d * d) / (2 * 88 * 88));
        p[0] += (dx / d) * push;
        p[1] += (dy / d) * push;
      }
      for (const r of ripples) {
        const age = time - r.born;
        const front = age * 520;
        const dx = p[0] - r.x, dy = p[1] - r.y;
        const d = Math.hypot(dx, dy) || 1;
        const off = d - front;
        const bump = 24 * Math.exp(-age * 1.3) * Math.exp(-(off * off) / (2 * 46 * 46));
        p[0] += (dx / d) * bump;
        p[1] += (dy / d) * bump;
      }
    }
    return pts;
  };

  const updateGame = (dt: number) => {
    if (mode === "ready") {
      readyT += dt;
      const step = Math.floor(readyT / (READY_SECONDS / 4));
      emitHud(Math.max(0, 3 - step));
      if (readyT >= READY_SECONDS) {
        mode = "play";
        gameT = 0;
        nextSpark = 0.1;
        nextBug = 4.5;
        emitHud(null);
      }
      return;
    }
    if (mode !== "play") return;
    gameT += dt;
    const p = gameT / GAME_SECONDS;
    if (gameT >= nextSpark) {
      const live = sparks.filter((s) => s.state === "live").length;
      if (live < 4 + Math.round(p * 2)) spawnSpark();
      nextSpark = gameT + 0.85 - p * 0.4;
    }
    if (gameT >= nextBug) {
      spawnBug();
      nextBug = gameT + 4 - p * 2.1;
    }
    if (gameT >= GAME_SECONDS) {
      mode = "over";
      sparks.forEach((s) => {
        if (s.state === "live") {
          s.state = "fade";
          s.t = 0;
        }
      });
      bugs.forEach((b) => {
        if (b.state === "crawl") {
          b.state = "squashed";
          b.t = 0;
        }
      });
      emitHud(null);
      events.end({ score, rings: target, caught, squashed, connected: labels.filter((l) => connected.has(l)) });
      return;
    }
    emitHud(null);
  };

  const drawSparks = (dt: number, unit: number) => {
    const k = 1 / unit;
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      const el = sparkEls[s.slot];
      let x = s.x, y = s.y, scale = 1, opacity = 1, timer = 0;
      if (s.state === "live") {
        const age = gameT - s.born;
        if (mode === "play" && age > s.life) {
          s.state = "fade";
          s.t = 0;
          streak = 0;
        }
        scale = easeOutBack(clamp01(age / 0.3));
        y += Math.sin(age * 4 + s.slot) * 3 * k;
        timer = clamp01(age / s.life);
      } else if (s.state === "caught") {
        s.t += dt;
        const q = clamp01(s.t / 0.42);
        const e = easeInCubic(q);
        x = s.fx + (PITH.x - s.fx) * e;
        y = s.fy + (PITH.y - s.fy) * e;
        scale = 1 - q * 0.6;
        timer = 1;
        if (q >= 1) {
          growthPoints += s.sun ? 2 : 1;
          target = ringsFor(growthPoints, n);
          firePulse();
          sparks.splice(i, 1);
          el.style.display = "none";
          continue;
        }
      } else {
        s.t += dt;
        const q = clamp01(s.t / 0.3);
        scale = 1 - q;
        opacity = 1 - q;
        timer = 1;
        if (q >= 1) {
          sparks.splice(i, 1);
          el.style.display = "none";
          continue;
        }
      }
      el.style.display = "";
      el.style.opacity = opacity.toFixed(3);
      el.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(k * scale * (s.sun ? 1.35 : 1)).toFixed(3)})`);
      el.dataset.sun = s.sun ? "1" : "";
      (el.querySelector("[data-timer]") as SVGCircleElement | null)?.setAttribute("stroke-dashoffset", timer.toFixed(3));
    }
  };

  const drawBugs = (dt: number, unit: number) => {
    const k = 1 / unit;
    for (let i = bugs.length - 1; i >= 0; i--) {
      const b = bugs[i];
      const el = bugEls[b.slot];
      let scale = 1, opacity = 1;
      if (b.state === "crawl") {
        const q = clamp01((gameT - b.born) / b.dur);
        // Stop at the edge of the heart.
        const ex = PITH.x - Math.cos(b.angle) * 24, ey = PITH.y - Math.sin(b.angle) * 24;
        const wob = Math.sin((gameT - b.born) * 9) * 4 * k;
        b.x = b.sx + (ex - b.sx) * q - Math.sin(b.angle) * wob;
        b.y = b.sy + (ey - b.sy) * q + Math.cos(b.angle) * wob;
        scale = easeOutBack(clamp01((gameT - b.born) / 0.35));
        if (q >= 1) {
          b.state = "bit";
          b.t = 0;
          streak = 0;
          growthPoints = Math.max(-2, growthPoints - 2);
          target = ringsFor(growthPoints, n);
          shake = 1;
          if (text) float(PITH.x, PITH.y - 40 / unit, text.bite, "bad");
        }
      } else {
        b.t += dt;
        const q = clamp01(b.t / 0.35);
        scale = b.state === "squashed" ? 1 + q * 0.6 : 1 - q;
        opacity = 1 - q;
        if (q >= 1) {
          bugs.splice(i, 1);
          el.style.display = "none";
          continue;
        }
      }
      el.style.display = "";
      el.style.opacity = opacity.toFixed(3);
      el.setAttribute(
        "transform",
        `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${((b.angle * 180) / Math.PI).toFixed(1)}) scale(${(k * scale).toFixed(3)})`,
      );
      const swing = Math.sin(time * 22 + b.slot) * 14;
      el.querySelector("[data-legs-a]")?.setAttribute("transform", `rotate(${swing.toFixed(1)})`);
      el.querySelector("[data-legs-b]")?.setAttribute("transform", `rotate(${(-swing).toFixed(1)})`);
    }
  };

  const drawFloaters = (unit: number) => {
    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i];
      const el = floatEls[f.slot];
      const q = (time - f.born) / 1.1;
      if (q >= 1) {
        floaters.splice(i, 1);
        el.style.display = "none";
        continue;
      }
      el.style.display = "";
      el.style.opacity = (q < 0.7 ? 1 : 1 - (q - 0.7) / 0.3).toFixed(3);
      el.setAttribute("x", f.x.toFixed(1));
      el.setAttribute("y", (f.y - (28 + easeOutCubic(q) * 46) / unit).toFixed(1));
      el.setAttribute("font-size", (15 / unit).toFixed(1));
    }
  };

  const frame = (now: number) => {
    raf = 0;
    if (!visible) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;
    const unit = pxPerUnit();

    if (pointer.has) {
      const p = toSvg(pointer.cx, pointer.cy);
      if (p) {
        const ease = 1 - Math.exp(-dt * 7);
        knot.x += (p[0] - knot.x) * ease;
        knot.y += (p[1] - knot.y) * ease;
      }
    }
    knot.strength += (knot.target - knot.strength) * (1 - Math.exp(-dt * 3));

    updateGame(dt);

    while (ripples.length && time - ripples[0].born > 2.6) ripples.shift();
    while (pulses.length && time - pulses[0].born > 3.6) pulses.shift();
    if (mode === "idle" && time >= nextPulse) {
      firePulse();
      nextPulse = time + 6;
    }

    // Growth: each ring grows once the one inside it is mostly grown, and
    // shrinks once the one outside it is mostly gone, so the tree adds and
    // loses rings at the bark.
    for (let i = 0; i < n; i++) {
      const want = i < target ? 1 : 0;
      if (want > growth[i] && i > 0 && growth[i - 1] < 0.55) continue;
      if (want < growth[i] && i < n - 1 && growth[i + 1] > 0.45) continue;
      const speed = mode === "idle" && time < 4 ? 3.2 : 2.6;
      growth[i] += Math.sign(want - growth[i]) * Math.min(Math.abs(want - growth[i]), dt * speed);
    }

    let outerR = 0;
    let bark = -1;
    for (let i = 0; i < n; i++) {
      const ring = data[i];
      const e = easeOutCubic(growth[i]);
      const pr = i === 0 ? 0 : curR[i - 1], px = i === 0 ? PITH.x : curX[i - 1], py = i === 0 ? PITH.y : curY[i - 1];
      const r0 = i === 0 ? 0 : data[i - 1].r, x0 = i === 0 ? PITH.x : data[i - 1].cx, y0 = i === 0 ? PITH.y : data[i - 1].cy;
      curR[i] = pr + (ring.r - r0) * e;
      curX[i] = px + (ring.cx - x0) * e;
      curY[i] = py + (ring.cy - y0) * e;
      if (growth[i] > 0.5) {
        bark = i;
        outerR = curR[i];
      }
    }

    const pulseRadii = pulses.map((p) => {
      const age = (time - p.born) / 3.4;
      return { age, r: Math.max(outerR, 120) * 1.04 * easeOutCubic(clamp01(age)) };
    });

    for (let i = 0; i < n; i++) {
      const el = ringEls[i];
      if (growth[i] <= 0.001) {
        el.style.opacity = "0";
        continue;
      }
      const ring = data[i];
      const breath = 1 + 0.008 * Math.sin(time * 0.9 - i * 0.42);
      const pts = deform(ringPoints(curX[i], curY[i], Math.max(1, curR[i] * breath), ring.waves, time, ring.drift));
      el.setAttribute("d", toPath(pts));
      el.style.opacity = easeOutCubic(growth[i]).toFixed(3);
      el.setAttribute("stroke-width", String(i === bark ? 2.4 : ring.w));
      let glow = 0;
      for (const p of pulseRadii) {
        if (p.age >= 1) continue;
        const off = (curR[i] - p.r) / 34;
        glow = Math.max(glow, Math.exp(-off * off) * (1 - p.age * 0.6));
      }
      el.setAttribute("stroke-opacity", Math.min(1, ring.o + glow * 0.5).toFixed(3));
    }

    pulseEls.forEach((el, slot) => {
      const pr = pulseRadii[slot];
      if (!pr || pr.age >= 1 || pr.r < 2) {
        el.style.opacity = "0";
        return;
      }
      // Follow the drifting centre of the rings the pulse is passing.
      let j = 0;
      while (j < n - 1 && curR[j] < pr.r) j++;
      const cx = PITH.x + (curX[j] - PITH.x) * Math.min(1, pr.r / Math.max(1, curR[j]));
      const cy = PITH.y + (curY[j] - PITH.y) * Math.min(1, pr.r / Math.max(1, curR[j]));
      el.setAttribute("d", toPath(deform(ringPoints(cx, cy, pr.r, data[j].waves, time, 0.12))));
      el.style.opacity = (Math.sin(Math.PI * clamp01(pr.age)) * 0.9).toFixed(3);
    });

    if (mode !== "idle" || sparks.length || bugs.length) {
      drawSparks(dt, unit);
      drawBugs(dt, unit);
    }
    drawFloaters(unit);

    const pithIn = easeOutBack(clamp01(time / 0.8));
    pithEl?.setAttribute("transform", `translate(${PITH.x} ${PITH.y}) scale(${pithIn.toFixed(3)}) translate(${-PITH.x} ${-PITH.y})`);
    let flare = 0;
    for (const p of pulses) flare = Math.max(flare, Math.exp(-(time - p.born) * 3));
    haloEl?.setAttribute("r", (30 + flare * 22 + Math.sin(time * 1.6) * 2).toFixed(2));
    haloEl?.setAttribute("fill-opacity", (0.4 + flare * 0.3).toFixed(2));
    coreEl?.setAttribute("r", (11 + Math.sin(time * 1.6) * 1.2).toFixed(2));

    const c = easeOutExpo(clamp01((time - 1.3) / 1.4));
    crackEl?.setAttribute("transform", `translate(${PITH.x} ${PITH.y}) scale(${c.toFixed(3)}) translate(${-PITH.x} ${-PITH.y})`);

    // A bite shakes the whole trunk.
    if (shake > 0.001) {
      shake = Math.max(0, shake - dt * 2.8);
      const a = 7 * shake;
      world?.setAttribute("transform", `translate(${((Math.random() - 0.5) * a).toFixed(1)} ${((Math.random() - 0.5) * a).toFixed(1)})`);
    } else {
      world?.removeAttribute("transform");
    }

    raf = requestAnimationFrame(frame);
  };

  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  // Stop drawing while the rings are off screen (phones scroll past them).
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  });
  io.observe(svg);
  raf = requestAnimationFrame(frame);

  return {
    startGame(f, l, t) {
      field = f;
      labels = l;
      text = t;
      clearEntities();
      mode = "ready";
      readyT = 0;
      gameT = 0;
      score = 0;
      streak = 0;
      caught = 0;
      connected.clear();
      squashed = 0;
      growthPoints = 0;
      target = START_RINGS;
      lastHud = "";
      emitHud(3);
    },
    quitGame() {
      mode = "idle";
      clearEntities();
      target = IDLE_RINGS;
      nextPulse = time + 1.5;
    },
    destroy() {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    },
  };
}
