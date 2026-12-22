import type { Metadata } from "next";
import {
  INDIAN_STATES,
  getAccountSummary,
  checkoutEmailFor,
  listAddresses,
  hasWhatsAppMarketingConsent,
} from "@palmpocket/core";
import { getSession } from "../../../lib/session";
import { CheckoutShell } from "./_components/CheckoutShell";
import { CheckoutFlow } from "./_components/CheckoutFlow";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ pay?: string }>;
}) {
  const [session, { pay }] = await Promise.all([getSession(), searchParams]);
  const [account, addresses, whatsAppOffers] = await Promise.all([
    session ? getAccountSummary(session.customerId) : Promise.resolve(null),
    session ? listAddresses(session.customerId) : Promise.resolve([]),
    session
      ? hasWhatsAppMarketingConsent(session.customerId)
      : Promise.resolve(false),
  ]);
  // Email for the order: the account's, else the one on their last order
  // (owner, 2026-12-11: phone sign-ins were asked again).
  const contactEmail = account ? await checkoutEmailFor(account) : null;

  return (
    <CheckoutShell>
      {/* Keyed by who's signed in: after signing in on this page the form
          starts over with their email and address (owner, 2026-12-11: it
          kept the empty values from before sign-in). */}
      <CheckoutFlow
        key={account?.id ?? "signed-out"}
        signedIn={Boolean(account)}
        account={
          account
            ? {
                name: account.name,
                email: account.emailVerified ? account.email : null,
                // Filled in at checkout, editable.
                contactEmail,
                phone: account.phoneVerified ? account.phone : null,
                // For the address form and Razorpay when they signed in with
                // email: their phone from the account.
                contactPhone: account.phone ?? null,
                whatsAppOffers,
              }
            : null
        }
        initialAddresses={addresses}
        initialMethod={
          pay === "cod" ? "COD" : pay === "part" ? "PART_COD" : "RAZORPAY"
        }
        states={INDIAN_STATES}
      />
    </CheckoutShell>
  );
}
