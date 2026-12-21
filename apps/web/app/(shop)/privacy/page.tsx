import type { Metadata } from "next";
import {
  ensureLegalPages,
  getLegalPage as readLegalPage,
} from "@palmpocket/core";
import { notFound } from "next/navigation";
import { cachedGetLegalPage as getLegalPage } from "../../../lib/cachedCatalog";
import { LegalPageView } from "@/_components/LegalPageView";

// Same reasoning as about/page.tsx: the chrome depends on siteMode, so the
// page needs a revalidate window to pick up an admin flipping it.
// Hourly safety net only: every admin save refreshes this page at once
// (CONTENT_PAGES in app/api/revalidate/route.ts). No prices or stock here.
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getLegalPage("privacy");
  return {
    title: page?.title ?? "Privacy Policy",
    description: "How Palm & Pocket collects and uses your information.",
    alternates: { canonical: "/privacy" },
  };
}

export default async function LegalPage() {
  let page = await getLegalPage("privacy");
  if (!page) {
    // Fresh database: the starting text hasn't been created yet, and the
    // coming soon page links here. Read past the cache once it is.
    await ensureLegalPages();
    page = await readLegalPage("privacy");
  }
  if (!page) notFound();
  return <LegalPageView page={page} />;
}
