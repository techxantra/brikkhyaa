import { contactPage } from "@/content/contact";
import { ogContentType, ogSize, renderOgImage } from "@/lib/og";

export const alt = `Contact — ${contactPage.title} ${contactPage.titleAccent}`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({ eyebrow: contactPage.eyebrow, title: contactPage.title, accent: contactPage.titleAccent });
}
