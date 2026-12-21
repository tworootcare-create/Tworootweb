import type { Metadata } from "next";
import { SiteHeader } from "@/_components/SiteHeader";
import { SiteFooter } from "@/_components/SiteFooter";
import { HoverLink } from "@/_components/HoverLink";

// A plain stand-in until the shop is designed. It stays hidden while the
// coming soon page is live (see proxy.ts).
export const metadata: Metadata = {
  title: "About",
  description: "Palm & Pocket: small things made for life on the move.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <main>
      <SiteHeader />
      <section className="mx-auto flex w-full max-w-[47.5rem] flex-col gap-6 px-6 py-14 text-brand-blue desk:py-24">
        <h1 className="font-display text-[2.5rem] leading-[1.05] desk:text-[4rem]">
          About us
        </h1>
        <p className="font-grotesk text-[length:max(1.125rem,13px)] leading-relaxed">
          Palm &amp; Pocket makes small things for life on the move: the
          commute, the gym, the flight, the long day out. Small enough for your
          palm, easy to keep in your pocket.
        </p>
        <HoverLink
          href="/collection/all"
          className="w-fit bg-brand-blue text-brand-white"
        >
          Explore the collection
        </HoverLink>
      </section>
      <SiteFooter />
    </main>
  );
}
