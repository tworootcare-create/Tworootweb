import type { Metadata } from "next";
import { verifyUnsubscribeToken } from "@palmpocket/core";
import { LinkPageShell } from "../../../_components/unsubscribe/LinkPageShell";
import { UnsubscribeButton } from "../../../_components/unsubscribe/UnsubscribeButton";
import { UNSUBSCRIBE_ERRORS } from "../../../../lib/messages/unsubscribe";

export const metadata: Metadata = {
  title: "Unsubscribe | Palm & Pocket",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

// The unsubscribe link in emails sent from admin Email.:
// opening it changes nothing (link scanners open every URL), the reader
// confirms with the button.
export default async function EmailUnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ t?: string }>;
}) {
  const { t: token = "" } = await searchParams;
  const link = verifyUnsubscribeToken(
    "email",
    token,
    process.env.UNSUBSCRIBE_LINK_SECRET,
  );

  return (
    <LinkPageShell>
      <h1 className="text-[length:max(2.25rem,28px)] font-medium leading-[1.05] tracking-tight">
        {link.ok
          ? "Stop Palm & Pocket offers and news?"
          : "We couldn't open this link."}
      </h1>
      {link.ok ? (
        <>
          <p className="text-[length:max(0.9375rem,13px)] leading-[1.5]">
            We&apos;ll stop sending you offers and news by email. Order emails,
            like delivery updates, still reach you.
          </p>
          <UnsubscribeButton
            token={token}
            endpoint="/api/email/unsubscribe"
            doneMessage="Done. You won't get offers and news from us by email anymore."
          />
        </>
      ) : (
        <p className="text-[length:max(0.9375rem,13px)] leading-[1.5]">
          {UNSUBSCRIBE_ERRORS.LINK_INVALID}
        </p>
      )}
    </LinkPageShell>
  );
}
