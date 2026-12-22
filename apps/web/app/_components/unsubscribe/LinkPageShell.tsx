import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

// Page frame for the unsubscribe links in emails: logo top left with a
// hairline under the header, then one narrow column.
export function LinkPageShell({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col bg-brand-white text-brand-blue">
      <header className="w-full border-b border-brand-blue/20">
        <div className="mx-auto flex w-full max-w-[90rem] items-center justify-between px-5 py-4 desk:px-14 desk:py-5">
          <Link href="/" aria-label="Palm & Pocket home">
            <Image
              src="/images/brand/logo-denim.svg"
              alt="Palm & Pocket"
              width={150}
              height={40}
              className="h-auto w-[6rem] desk:w-[7.5rem]"
              priority
            />
          </Link>
          <a
            href="mailto:info@palmandpocket.com"
            className="text-[length:max(0.8125rem,11px)] underline underline-offset-2"
          >
            Need help? Write to us
          </a>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-[40rem] flex-1 flex-col gap-6 px-5 py-10 desk:py-16">
        {children}
      </div>
    </main>
  );
}
