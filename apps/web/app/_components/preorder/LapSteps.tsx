import type { PreorderPublicTier } from "@palmpocket/core";
import { formatOrdinalDate } from "@palmpocket/core/dates";
import { lapDates } from "./usePreorderStatus";

// The pre-order laps as a line of dots (owner's ribbon and pop-up
// references, 2026-12-11): finished laps greyed and crossed out, the live lap
// a bright dot, later laps outlined. "ribbon" sits on the navy banner with the
// lap names; "popup" sits on the green pop-up with dates and the % off.

function Lock() {
  return (
    <svg viewBox="0 0 16 16" className="inline size-3 fill-current" aria-hidden>
      <path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2h.5A1 1 0 0 1 13 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zm1.5 0h4V5a2 2 0 0 0-4 0z" />
    </svg>
  );
}

export function LapSteps({
  tiers,
  liveIndex,
  variant,
  showLabels = true,
}: {
  tiers: PreorderPublicTier[];
  liveIndex: number;
  variant: "ribbon" | "popup";
  showLabels?: boolean;
}) {
  const ribbon = variant === "ribbon";
  const line = ribbon ? "bg-brand-beige/25" : "bg-brand-blue/30";
  const done = ribbon ? "bg-brand-green" : "bg-brand-blue";
  return (
    <ol
      className="relative grid"
      style={{ gridTemplateColumns: `repeat(${tiers.length}, minmax(0, 1fr))` }}
      aria-label="Pre-order laps"
    >
      {/* The line runs from the first dot to the last, filled up to the live one. */}
      <span
        aria-hidden
        className={`absolute top-[0.4375rem] h-0.5 ${line}`}
        style={{
          left: `${50 / tiers.length}%`,
          right: `${50 / tiers.length}%`,
        }}
      />
      <span
        aria-hidden
        className={`absolute top-[0.4375rem] h-0.5 ${done}`}
        style={{
          left: `${50 / tiers.length}%`,
          width: `${(Math.max(0, liveIndex) / tiers.length) * 100}%`,
        }}
      />
      {tiers.map((tier, index) => {
        const past = index < liveIndex;
        const live = index === liveIndex;
        const dot = live
          ? ribbon
            ? "size-4 bg-brand-green ring-4 ring-brand-green/25"
            : "size-4 bg-brand-blue ring-4 ring-brand-blue/20"
          : past
            ? ribbon
              ? "size-3 bg-brand-beige/45"
              : "size-3 bg-brand-blue/35"
            : ribbon
              ? "size-3 border-2 border-brand-beige/45 bg-brand-blue"
              : "size-3 border-2 border-brand-blue/50 bg-brand-green";
        const text = live
          ? ribbon
            ? "font-semibold text-brand-green"
            : "font-bold text-brand-blue"
          : past
            ? ribbon
              ? "text-brand-beige/45 line-through"
              : "text-brand-blue/50"
            : ribbon
              ? "text-brand-beige/70"
              : "text-brand-blue/70";
        return (
          <li
            key={tier.label + index}
            aria-current={live ? "step" : undefined}
            className="relative flex flex-col items-center gap-1.5"
          >
            <span className="flex h-4 items-center">
              <span className={`rounded-full ${dot}`} />
            </span>
            {showLabels ? (
              ribbon ? (
                // Each lap's name (computers), start day and % off, so the
                // dots aren't a bare timeline (owner, 2026-12-12).
                <span
                  className={`flex flex-col items-center text-center font-grotesk text-[length:max(0.6875rem,10px)] leading-tight ${text}`}
                >
                  <span className="hidden desk:block">{tier.label}</span>
                  {/* Date and % on two lines: on one line four laps
                      ran into each other on phones (2026-12-12). */}
                  <span className="whitespace-nowrap">
                    {live ? "Now" : formatOrdinalDate(tier.startsAt)}
                  </span>
                  <span className="whitespace-nowrap">{tier.percent}% off</span>
                </span>
              ) : (
                <span
                  className={`flex flex-col items-center text-center font-grotesk text-[length:max(0.75rem,11px)] uppercase leading-tight ${text}`}
                >
                  <span className="whitespace-nowrap">
                    {live ? (
                      "Now"
                    ) : (
                      <>
                        {past ? null : <Lock />}{" "}
                        {formatOrdinalDate(tier.startsAt)}
                      </>
                    )}
                  </span>
                  <span className={`normal-case ${past ? "line-through" : ""}`}>
                    {tier.percent}% off
                  </span>
                </span>
              )
            ) : null}
            <span className="sr-only">
              {`${tier.label}, ${lapDates(tier)}, ${tier.percent}% off${past ? ", finished" : live ? ", live now" : ""}`}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** "exciting gifts", with the worth ("worth ₹2,500") read from the lap's gift text. */
export function giftParts(
  giftLabel: string | null,
): { text: string; worth: string | null } | null {
  if (!giftLabel?.trim()) return null;
  const worth = /worth\s*(₹\s?[\d,]+)/i.exec(giftLabel)?.[1] ?? null;
  return { text: "exciting gifts", worth: worth ? `worth ${worth}` : null };
}

export function GiftIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M3 9h18v4H3zM5 13h14v8H5zM12 9v12" />
      <path d="M12 9c-1.5-3.5-6-4-6-1.5S10.5 9 12 9zm0 0c1.5-3.5 6-4 6-1.5S13.5 9 12 9z" />
    </svg>
  );
}
