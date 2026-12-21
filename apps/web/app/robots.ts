import type { MetadataRoute } from "next";
import { getSiteSetting } from "@palmpocket/core";
import { SITE_URL } from "../lib/seo/siteUrl";

// Cheap and shared with sitemap.ts's own branch, reads the same
// getSiteSetting() proxy.ts already calls (15s in-process cache), so this
// isn't a live DB query on every crawl.
export const revalidate = 300;

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { siteMode } = await getSiteSetting();

  if (siteMode === "WAITLIST") {
    // Only the coming soon page and the privacy policy exist for now. "/$"
    // is the homepage alone, so Google never collects hidden shop pages.
    return {
      rules: {
        userAgent: "*",
        allow: [
          "/$",
          "/?",
          "/privacy",
          "/images/",
          "/_next/",
          "/favicon.ico",
          "/icon.png",
          "/apple-icon.png",
        ],
        disallow: "/",
      },
      sitemap: `${SITE_URL}/sitemap.xml`,
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private or per-shopper pages: no value in search results.
      // "/insider/" (with the slash) is the signed links from Insider
      // emails; the public /insiders page stays crawlable.
      disallow: [
        "/api/",
        "/account",
        "/cart",
        "/checkout",
        "/login",
        "/search",
        "/review",
        "/insider/",
        "/newsletter/",
        "/email/",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
