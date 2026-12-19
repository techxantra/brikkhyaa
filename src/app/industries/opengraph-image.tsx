import { industriesPage } from "@/content/industries";
import { ogContentType, ogSize, renderOgImage } from "@/lib/og";

export const alt = `Industries: ${industriesPage.title} ${industriesPage.titleAccent}`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({ eyebrow: industriesPage.eyebrow, title: industriesPage.title, accent: industriesPage.titleAccent });
}
