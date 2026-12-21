import {
  formatLegalBody,
  getSiteSetting,
  type LegalPageView as LegalPageData,
} from "@palmpocket/core";
import { SiteHeader } from "@/_components/SiteHeader";
import { SiteFooter } from "@/_components/SiteFooter";
import Link from "next/link";
import { CookieChoiceLink } from "@/_components/CookieBanner";
import { GrievanceOfficer } from "@/_components/CompanyDetails";

// A plain reading layout. While the shop is hidden the page gets a small logo
// header and company footer, not the full shop ones.
export async function LegalPageView({
  page,
  children,
}: {
  page: LegalPageData;
  /** Shown after the last point (the Warranty page's claim form). */
  children?: React.ReactNode;
}) {
  const { siteMode, companyName, registeredAddress, contactEmail } =
    await getSiteSetting();
  const isWaitlistMode = siteMode === "WAITLIST";

  return (
    <main>
      {isWaitlistMode ? (
        <header className="bg-brand-blue px-6 py-5 desk:px-14">
          <Link href="/" className="inline-block">
            {/* A 7KB vector, nothing for next/image to shrink. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/brand/logo-white.svg"
              alt="Palm & Pocket, home"
              width={2172}
              height={1356}
              className="h-[3.5rem] w-auto"
            />
          </Link>
        </header>
      ) : (
        <SiteHeader />
      )}
      <article className="flex flex-col items-center bg-brand-white px-6 py-14 desk:px-14">
        <div className="flex w-full max-w-[47.5rem] flex-col gap-8">
          <div className="flex flex-col gap-3">
            <h1 className="font-display text-[2.25rem] leading-[1.05] text-brand-blue desk:text-[3rem]">
              {page.title}
            </h1>
            <p className="font-grotesk text-[length:max(0.6875rem,11px)] text-brand-blue/70">
              Last updated{" "}
              {new Date(page.updatedAt).toLocaleDateString("en-IN")}
            </p>
            {page.intro ? (
              <p className="font-grotesk text-[length:max(1rem,11px)] text-brand-blue">
                {page.intro}
              </p>
            ) : null}
          </div>

          {page.sections.map((section) => (
            <section key={section.id} className="flex flex-col gap-3">
              <h2 className="font-display text-[1.5rem] leading-[1.1] text-brand-blue">
                {section.heading}
              </h2>
              {formatLegalBody(section.body).map((block, index) =>
                block.type === "list" ? (
                  <ul
                    key={index}
                    className="flex list-disc flex-col gap-1 pl-5 font-grotesk text-[length:max(1rem,11px)] text-brand-blue"
                  >
                    {block.items.map((item, itemIndex) => (
                      <li key={itemIndex}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p
                    key={index}
                    className="font-grotesk text-[length:max(1rem,11px)] text-brand-blue"
                  >
                    {block.text}
                  </p>
                ),
              )}
            </section>
          ))}
          {page.slug === "privacy" ? <CookieChoiceLink /> : null}
          {page.slug === "terms" || page.slug === "refunds" ? (
            <GrievanceOfficer />
          ) : null}
          {children}
        </div>
      </article>
      {isWaitlistMode ? (
        <footer className="bg-brand-purple px-6 py-8 text-center font-grotesk text-[length:max(0.875rem,13px)] leading-[1.6] text-brand-black">
          <p>{[companyName, registeredAddress].filter(Boolean).join(", ")}</p>
          {contactEmail ? (
            <a href={`mailto:${contactEmail}`} className="underline">
              {contactEmail}
            </a>
          ) : null}
        </footer>
      ) : (
        <SiteFooter />
      )}
    </main>
  );
}
