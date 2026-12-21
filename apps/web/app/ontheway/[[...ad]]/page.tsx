import { AD_VERSIONS, DEFAULT_HEADLINE, adVersionOf } from "@palmpocket/core";
import type { Metadata } from "next";
import { preload } from "react-dom";
import { PRINT_SRC } from "../_tear/Sachet";
import { TearPage } from "../_tear/TearPage";

// The coming soon page. Visitors never see this address: while the site is in
// WAITLIST mode, proxy.ts shows it at "/", and "/?for=gym" shows the gym ad's
// version. Every version is built ahead of time and reads nothing from the
// database, so a rush of ad clicks is served straight from the CDN.
export const dynamicParams = false;

export function generateStaticParams() {
  return [
    { ad: [] },
    ...Object.keys(AD_VERSIONS).map((version) => ({ ad: [version] })),
  ];
}

const title = "Palm & Pocket | Coming soon";
const description =
  "Skincare for out and about. A cool spearmint face wipe, one to a sachet. Be the first to know when it’s out.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description,
    url: "/",
    siteName: "Palm & Pocket",
    images: [{ url: "/images/launch/share.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
};

export default async function ComingSoonPage({
  params,
}: {
  params: Promise<{ ad?: string[] }>;
}) {
  const version = adVersionOf((await params).ad?.[0]);
  preload(PRINT_SRC, { as: "image", fetchPriority: "high" });
  return (
    <TearPage
      headline={version ? AD_VERSIONS[version].headline : DEFAULT_HEADLINE}
      adVersion={version}
    />
  );
}
