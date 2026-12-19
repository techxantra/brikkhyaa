import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter_Tight } from "next/font/google";
import { DiscoveryToasts } from "@/components/discovery/DiscoveryToasts";
import { Header } from "@/components/layout/Header";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { SiteBar } from "@/components/layout/SiteBar";
import { CursorHighlight } from "@/components/motion/CursorHighlight";
import { MotionProvider, motionBootScript } from "@/components/motion/MotionProvider";
import { JsonLd } from "@/components/ui/JsonLd";
import { home } from "@/content/home";
import { site } from "@/content/site";
import { brandColors } from "@/lib/brand";
import { organizationLd, websiteLd } from "@/lib/jsonld";
import { siteUrl } from "@/lib/seo";
import "./globals.css";

const sans = Inter_Tight({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter-tight",
  display: "swap",
});

const serif = Instrument_Serif({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: home.metaTitle,
    template: `%s | ${site.legalName}`,
  },
  description: site.description,
  applicationName: site.legalName,
  keywords: [...site.keywords],
  authors: [{ name: site.legalName, url: siteUrl }],
  creator: site.legalName,
  publisher: site.legalName,
  category: "technology",
  formatDetection: { telephone: false, email: false, address: false },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.legalName,
    locale: "en_IN",
    url: "/",
    title: home.metaTitle,
    description: site.description,
  },
  twitter: { card: "summary_large_image", title: home.metaTitle, description: site.description },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  appleWebApp: { title: site.name, capable: true, statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: brandColors.paper },
    { media: "(prefers-color-scheme: dark)", color: brandColors.ink },
  ],
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" id="top" className={`${sans.variable} ${serif.variable}`} data-motion="on" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionBootScript }} />
      </head>
      <body>
        <JsonLd data={[organizationLd(), websiteLd()]} />
        <MotionProvider>
          <Header />
          <main id="main">{children}</main>
          <SiteBar />
          <MobileTabBar />
          <DiscoveryToasts />
          <CursorHighlight />
        </MotionProvider>
      </body>
    </html>
  );
}
