import { LegalScreen } from "@/components/sections/LegalScreen";
import { privacy } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: privacy.metaTitle, description: privacy.metaDescription, path: "/privacy" });

export default function PrivacyPage() {
  return <LegalScreen title={privacy.title} path="/privacy" sections={privacy.sections} />;
}
