/**
 * The mark as standalone SVG strings, for generated images (share previews,
 * app icons) where React components can't be used directly.
 */
import { brandColors, markGeometry as g } from "./brand";

type Opts = { ink?: string; pith?: string; variant?: "full" | "simple"; background?: string; padding?: number; radius?: number };

export function markSvg({ ink = brandColors.forest, pith = brandColors.accent, variant = "full", background, padding = 0, radius = 0 }: Opts = {}) {
  const simple = variant === "simple";
  const inner = 64 - padding * 2;
  const scale = inner / 64;
  const rings = simple
    ? `<path d="${g.bark}" stroke-width="7"/>`
    : `<path d="${g.bark}" stroke-width="5"/><path d="${g.ring2}" stroke-width="2.2"/><path d="${g.ring3}" stroke-width="2"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${
    background ? `<rect width="64" height="64" rx="${radius}" fill="${background}"/>` : ""
  }<defs><mask id="c" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64"><rect width="64" height="64" fill="#fff"/><path d="${
    simple ? g.iconCrack : g.crack
  }" fill="#000"/></mask></defs><g transform="translate(${padding} ${padding}) scale(${scale})"><path d="${g.stem}" fill="${ink}"/><g mask="url(#c)" fill="none" stroke="${ink}">${rings}</g><circle cx="${g.pith.cx}" cy="${g.pith.cy}" r="${
    simple ? g.iconPithR : g.pith.r
  }" fill="${pith}"/></g></svg>`;
}

export const svgDataUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
