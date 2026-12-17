import { home } from "@/content/home";
import { site } from "@/content/site";
import { ogContentType, ogSize, renderOgImage } from "@/lib/og";

export const alt = `${site.legalName} — ${site.tagline}`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({ eyebrow: site.tagline, title: home.hero.lines.join(" "), accent: home.hero.accent });
}
