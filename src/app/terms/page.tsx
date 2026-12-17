import { LegalScreen } from "@/components/sections/LegalScreen";
import { terms } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: terms.metaTitle, description: terms.metaDescription, path: "/terms" });

export default function TermsPage() {
  return <LegalScreen title={terms.title} path="/terms" sections={terms.sections} />;
}
