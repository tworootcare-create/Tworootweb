// The coming soon page has one headline per ad. An ad links to
// palmandpocket.com/?for=gym and the page opens with the gym headline.
// Pure (no database), so the storefront's proxy and pages can both use it.

export interface AdVersion {
  /** What staff see in admin. */
  label: string;
  headline: string;
}

export const DEFAULT_HEADLINE = "Skincare for the hours in between.";

export const AD_VERSIONS = {
  commute: {
    label: "Commute",
    headline: "An hour each way. None of it near a sink.",
  },
  gym: {
    label: "Gym",
    headline: "Workout done. Your skincare’s at home.",
  },
  flight: {
    label: "Flight",
    headline: "Six hours in the air. Your skincare’s in the hold.",
  },
} as const satisfies Record<string, AdVersion>;

export type AdVersionKey = keyof typeof AD_VERSIONS;

/** The ad version a link asks for, or null for anything we don't know. */
export function adVersionOf(value: unknown): AdVersionKey | null {
  if (typeof value !== "string") return null;
  const key = value.trim().toLowerCase();
  return Object.hasOwn(AD_VERSIONS, key) ? (key as AdVersionKey) : null;
}
