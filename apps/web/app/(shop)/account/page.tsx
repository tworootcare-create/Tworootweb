import type { Metadata } from "next";
import Link from "next/link";
import {
  INDIAN_STATES,
  getAccountSummary,
  listAddresses,
  listCustomerOrders,
} from "@palmpocket/core";
import { ProductImage } from "@/_components/ProductImage";
import { AccountTabs, type AccountTabId } from "./AccountTabs";
import { LoadingCard } from "@/_components/LoadingBlocks";
import { Suspense } from "react";
import { getSession } from "../../../lib/session";
import { SignInScreen } from "../login/SignInScreen";
import { ORDER_STATUS_LABELS, rupees } from "../../../lib/messages/commerce";
import { CheckoutShell } from "../checkout/_components/CheckoutShell";
import { Card } from "../checkout/_components/parts";
import {
  AddContact,
  AddressBook,
  NameEditor,
  SignOutButton,
} from "./AccountClient";

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

// No Figma frame: built in the checkout frames' style (approved 2026-11-09).
const TAB_IDS: readonly AccountTabId[] = ["orders", "profile", "addresses"];

const DATE = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  // Signed out: the sign-in box right here, no redirect (see SignInScreen).
  const session = await getSession();
  if (!session) return <SignInScreen next="/account" />;
  const account = await getAccountSummary(session.customerId);
  if (!account) return <SignInScreen next="/account" />;
  const { tab: tabParam } = await searchParams;
  const tab: AccountTabId = TAB_IDS.find((id) => id === tabParam) ?? "orders";
  const first = account.name?.split(/\s+/)[0];

  return (
    <CheckoutShell header="site">
      <div className="flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-script text-[length:max(1.25rem,16px)] uppercase">
              Your account
            </p>
            <h1 className="font-display text-[length:max(3rem,34px)] font-bold uppercase leading-[0.95]">
              {first ? `Hey, ${first}` : "Your account"}
            </h1>
          </div>
          <SignOutButton />
        </div>

        <div className="grid grid-cols-1 gap-8">
          {/* One grid cell: the tabs and their panels stay together. */}
          <div className="flex min-w-0 flex-col gap-8">
            <AccountTabs
              initial={tab}
              panels={{
                orders: (
                  <Suspense fallback={<LoadingCard squiggle lines={3} />}>
                    <Orders customerId={session.customerId} />
                  </Suspense>
                ),
                profile: (
                  <Card className="flex max-w-[40rem] flex-col gap-6">
                    <div className="flex flex-col gap-2">
                      <p className="font-grotesk text-[length:max(0.6875rem,10px)] uppercase tracking-[0.06em]">
                        Name
                      </p>
                      <NameEditor initial={account.name} />
                    </div>
                    <div className="flex flex-col gap-2">
                      <p className="font-grotesk text-[length:max(0.6875rem,10px)] uppercase tracking-[0.06em]">
                        Email
                      </p>
                      {account.email && account.emailVerified ? (
                        <p className="font-grotesk">
                          {account.email}{" "}
                          <span className="text-[0.75rem]">✓ verified</span>
                        </p>
                      ) : (
                        <AddContact kind="email" />
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      <p className="font-grotesk text-[length:max(0.6875rem,10px)] uppercase tracking-[0.06em]">
                        Mobile number
                      </p>
                      {account.phone && account.phoneVerified ? (
                        <p className="font-grotesk">
                          {account.phone}{" "}
                          <span className="text-[0.75rem]">✓ verified</span>
                        </p>
                      ) : (
                        <AddContact kind="phone" />
                      )}
                    </div>
                    <p className="font-grotesk text-[length:max(0.75rem,11px)]">
                      Want a copy of your data or your account deleted? Write to{" "}
                      <a
                        className="underline"
                        href="mailto:info@palmandpocket.com"
                      >
                        info@palmandpocket.com
                      </a>
                      .
                    </p>
                  </Card>
                ),
                addresses: (
                  <Suspense
                    fallback={
                      <LoadingCard
                        squiggle
                        lines={3}
                        className="max-w-[48rem]"
                      />
                    }
                  >
                    <Addresses customerId={session.customerId} />
                  </Suspense>
                ),
              }}
            />
          </div>
        </div>
      </div>
    </CheckoutShell>
  );
}

async function Addresses({ customerId }: { customerId: string }) {
  return (
    <Card className="max-w-[48rem]">
      <AddressBook
        initial={await listAddresses(customerId)}
        states={INDIAN_STATES}
      />
    </Card>
  );
}

async function Orders({ customerId }: { customerId: string }) {
  const orders = await listCustomerOrders(customerId);
  if (orders.length === 0) {
    return (
      <Card className="flex flex-col items-start gap-3">
        <p className="font-display text-[length:max(1.25rem,16px)] font-bold">
          No orders yet.
        </p>
        <p className="font-grotesk">
          When you order, you&apos;ll be able to track it here.
        </p>
        <Link
          href="/collection/all"
          className="ui-btn rounded-full bg-brand-blue px-6 py-3 font-grotesk text-[length:max(0.8125rem,11px)] uppercase text-brand-beige"
        >
          Start shopping
        </Link>
      </Card>
    );
  }
  const current = orders.filter((o) => o.isCurrent);
  const past = orders.filter((o) => !o.isCurrent);
  const list = (items: typeof orders) => (
    <ul className="flex flex-col gap-3">
      {items.map((order) => (
        <li key={order.orderNumber}>
          <Link
            href={`/account/orders/${order.orderNumber}`}
            className="flex items-center gap-4 rounded-[1.25rem] border border-brand-blue bg-brand-white p-4 hover:bg-brand-beige"
          >
            <span className="relative size-16 shrink-0 overflow-hidden rounded-[0.75rem] bg-[#f0e9da]">
              <ProductImage
                src={order.firstItem?.imageUrl ?? undefined}
                alt=""
                fill
                sizes="64px"
                className="object-cover"
              />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-[length:max(1rem,13px)] font-bold">
                #{order.orderNumber}
              </span>
              <span className="block font-grotesk text-[length:max(0.75rem,11px)]">
                {DATE.format(order.placedAt)} · {order.itemCount} item
                {order.itemCount === 1 ? "" : "s"} · {rupees(order.total)}
              </span>
              {order.isPreorder && order.status !== "PENDING" ? (
                <span className="block font-grotesk text-[length:max(0.75rem,11px)]">
                  Pre-order ·{" "}
                  {order.paymentMethod === "COD"
                    ? "pay on delivery"
                    : "paid in full"}
                </span>
              ) : null}
            </span>
            <span
              className={`shrink-0 rounded-full px-3 py-1 font-grotesk text-[length:max(0.6875rem,10px)] uppercase ${order.awaitingPayment ? "bg-brand-blue text-brand-beige" : "bg-brand-green"}`}
            >
              {order.awaitingPayment
                ? "Finish payment"
                : ORDER_STATUS_LABELS[order.status]}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="flex flex-col gap-8">
      {current.length ? (
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-[length:max(1.5rem,20px)] font-bold uppercase">
            On the way
          </h2>
          {list(current)}
        </section>
      ) : null}
      {past.length ? (
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-[length:max(1.5rem,20px)] font-bold uppercase">
            Past orders
          </h2>
          {list(past)}
        </section>
      ) : null}
    </div>
  );
}
