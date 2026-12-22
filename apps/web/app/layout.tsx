import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter } from "next/font/google";
import { SITE_URL } from "../lib/seo/siteUrl";
import { JsonLd } from "../lib/seo/jsonLd";
import {
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
} from "../lib/seo/structuredData";
import { AnalyticsProvider } from "./_components/AnalyticsProvider";
import { CookieBanner } from "./_components/CookieBanner";
import { MetaDomainTag } from "./_components/MetaDomainTag";
import { MetaPixel } from "./_components/MetaPixel";
import { MetaPixelHead } from "./_components/MetaPixelHead";
import { WebVitals } from "./_components/WebVitals";
import "./globals.css";

// Instrument Serif for headings, Inter for everything else (owner,
// 2026-12-22: type that catches the eye but stays quiet). The logo is artwork
// and keeps its own lettering.
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-serif",
  display: "swap",
});
const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

// viewport-fit=cover lets content reach the notch/home-bar area; globals.css
// pads the body with env(safe-area-inset-*) so nothing sits under them.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#2F5D98",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Palm & Pocket", template: "%s | Palm & Pocket" },
  description: "Skincare for out and about. Care designed for life in motion.",
};

// Only what every page needs. The bag and pop-ups live in (shop)/layout.tsx.
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <head>
        <MetaPixelHead />
        <MetaDomainTag />
      </head>
      <body>
        <JsonLd data={buildOrganizationJsonLd()} />
        <JsonLd data={buildWebSiteJsonLd()} />
        {children}
        <AnalyticsProvider />
        <WebVitals />
        <MetaPixel />
        <CookieBanner />
      </body>
    </html>
  );
}
