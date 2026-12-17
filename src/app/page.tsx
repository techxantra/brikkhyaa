import { Hero } from "@/components/sections/Hero";
import { home } from "@/content/home";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: home.metaTitle,
  description: home.metaDescription,
  path: "/",
  absoluteTitle: true,
});

export default function HomePage() {
  return <Hero />;
}
