import type { Metadata } from "next";
import {
  getEffectiveJoinMode,
  getSiteSetting,
  listActiveInsiderUpdates,
} from "@palmpocket/core";
import { InsiderUpdates } from "@/_components/InsiderUpdates";
import { SiteHeader } from "@/_components/SiteHeader";
import { SiteFooter } from "@/_components/SiteFooter";
import { InsidersJoinSection } from "@/_components/InsidersJoinSection";

export const metadata: Metadata = {
  title: "Join Palm & Pocket Insiders",
  description:
    "Sign up as an Palm & Pocket Insider for a personal, lifetime discount code, first picks and event access.",
};

// Hourly safety net only: every admin save refreshes this page at once
// (CONTENT_PAGES in app/api/revalidate/route.ts). No prices or stock here.
export const revalidate = 3600;

// "Find your moment" after launch (owner, 2026-11-16). No Figma frame of its own:
// the site header and footer around the existing "join palmpocket insiders"
// section from the waitlist page, approved as the basic layout. While the
// site is in waitlist mode, proxy.ts sends visitors to /ontheway instead.
export default async function InsidersPage() {
  const [{ instagramUrl }, updates, joinMode] = await Promise.all([
    getSiteSetting(),
    listActiveInsiderUpdates(),
    getEffectiveJoinMode(),
  ]);
  return (
    <main className="flex flex-col items-center bg-brand-beige text-brand-blue">
      <SiteHeader />
      <InsidersJoinSection
        instagramUrl={instagramUrl}
        place="insiders"
        inviteOnly={joinMode === "INVITE_OR_APPLY"}
      />
      <InsiderUpdates updates={updates} />
      <div className="w-full">
        <SiteFooter />
      </div>
    </main>
  );
}
