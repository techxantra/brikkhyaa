import type { Metadata } from "next";
import { site } from "@/content/site";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || site.url).replace(/\/$/, "");

export function absoluteUrl(path = "/") {
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

type PageMetaInput = {
  /** Short page title; the layout template adds " — Brikkhyaa". */
  title: string;
  description: string;
  path: string;
  /** Use the title exactly as given (home page). */
  absoluteTitle?: boolean;
};

/**
 * Per-page search and sharing metadata. Share images come from the
 * opengraph-image file next to each page, which Next.js wires up itself.
 */
export function pageMetadata({ title, description, path, absoluteTitle }: PageMetaInput): Metadata {
  const shareTitle = absoluteTitle ? title : `${title} — ${site.legalName}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      siteName: site.legalName,
      locale: "en_IN",
      title: shareTitle,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
    },
  };
}
