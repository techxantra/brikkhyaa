import { servicesPage } from "@/content/services";
import { ogContentType, ogSize, renderOgImage } from "@/lib/og";

export const alt = `Services — ${servicesPage.title} ${servicesPage.titleAccent}`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({ eyebrow: servicesPage.eyebrow, title: servicesPage.title, accent: servicesPage.titleAccent });
}
