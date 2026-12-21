"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  CONSENT_EVENT,
  readCookieChoice,
  resetCookieChoice,
  saveCookieChoice,
} from "../../lib/analytics/consent";
import { track } from "../../lib/analytics/track";

/**
 * Cookie choice bar, fixed at the bottom until the visitor chooses. The Meta
 * pixel is on unless they tap "Decline". Its height goes into --cookie-bar so
 * the coming soon page can fit the pocket above it.
 */
export function CookieBanner() {
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => setOpen(readCookieChoice() === null);
    sync();
    window.addEventListener(CONSENT_EVENT, sync);
    return () => window.removeEventListener(CONSENT_EVENT, sync);
  }, []);

  useEffect(() => {
    if (!open || !bar.current) return;
    const el = bar.current;
    const root = document.documentElement.style;
    const watch = new ResizeObserver(() =>
      root.setProperty("--cookie-bar", `${el.offsetHeight}px`),
    );
    watch.observe(el);
    return () => {
      watch.disconnect();
      root.removeProperty("--cookie-bar");
    };
  }, [open]);

  if (!open) return null;
  const choose = (choice: "denied" | "granted") => {
    saveCookieChoice(choice);
    track("cookie_choice", {
      choice: choice === "denied" ? "declined" : "accepted",
    });
  };
  return (
    <div
      ref={bar}
      role="region"
      aria-label="Cookie choice"
      className="fixed inset-x-0 bottom-0 z-[60] bg-brand-white pb-[env(safe-area-inset-bottom)] font-grotesk text-brand-blue"
    >
      <div className="mx-auto flex w-full max-w-[1240px] items-center justify-between gap-[12px] px-[16px] py-[6px]">
        <p className="text-[13px] leading-[1.35]">
          We use cookies to measure our ads.{" "}
          <Link
            href="/privacy"
            prefetch={false}
            className="underline underline-offset-2"
          >
            Privacy
          </Link>
        </p>
        <div className="flex shrink-0 gap-[6px] text-[14px] font-semibold">
          <button
            type="button"
            onClick={() => choose("denied")}
            className="h-[44px] rounded-[4px] border border-brand-blue px-[12px]"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => choose("granted")}
            className="h-[44px] rounded-[4px] border border-brand-blue px-[16px]"
          >
            Okay
          </button>
        </div>
      </div>
    </div>
  );
}

/** "Change cookie choice" link for the privacy page: shows the bar again. */
export function CookieChoiceLink() {
  return (
    <button
      type="button"
      onClick={resetCookieChoice}
      className="w-fit font-grotesk text-[length:max(1rem,11px)] text-brand-blue underline underline-offset-2"
    >
      Change your cookie choice
    </button>
  );
}
