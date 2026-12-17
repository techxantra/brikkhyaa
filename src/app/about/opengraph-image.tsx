import { about } from "@/content/about";
import { ogContentType, ogSize, renderOgImage } from "@/lib/og";

export const alt = `About — ${about.title} ${about.titleAccent}`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({ eyebrow: about.eyebrow, title: about.title, accent: about.titleAccent });
}
