import type { AdVersionKey } from "@palmpocket/core";
import type { ProductKey } from "./Products";

// The day on the dial. Hours are 24-hour numbers (8.5 is 8:30 am).

export const DAY_START = 7;
export const DAY_END = 22;
/** The hour at the top. It puts AM and PM level, and the night in the pocket. */
const TOP_HOUR = (DAY_START + DAY_END) / 2;

export interface Stop {
  at: number;
  line: string;
  /** What we make for this moment. The two ends are the routine at home. */
  product?: ProductKey;
}

export const STOPS: readonly Stop[] = [
  { at: DAY_START, line: "Morning routine, done at home." },
  { at: 8.75, line: "The metro, packed to the doors.", product: "wipes" },
  { at: 11.5, line: "Hour three of office AC.", product: "mist" },
  { at: 14.25, line: "Out in the afternoon sun.", product: "sunscreen" },
  { at: 16.75, line: "Gate 14. The flight’s delayed.", product: "handCream" },
  { at: 19.25, line: "Gym done, shower’s far away.", product: "deo" },
  { at: DAY_END, line: "Night routine, back at home." },
];

/** Where the hand comes to rest on arrival, so an ad and its page match. */
export const AD_HOUR: Record<AdVersionKey | "none", number> = {
  none: 8.75,
  commute: 8.75,
  flight: 16.75,
  gym: 19.25,
};

export const clampHour = (hour: number) =>
  Math.min(Math.max(hour, DAY_START), DAY_END);

/** Degrees clockwise from the top of the dial. */
export const angleOf = (hour: number) => (hour - TOP_HOUR) * 15;

/** The hour under a finger, from its distance right of and below the centre. */
export const hourAt = (dx: number, dy: number) =>
  clampHour((Math.atan2(dx, -dy) * 180) / Math.PI / 15 + TOP_HOUR);

/** The stop closest to this hour. */
export const stopAt = (hour: number): Stop =>
  STOPS.reduce((best, stop) =>
    Math.abs(stop.at - hour) < Math.abs(best.at - hour) ? stop : best,
  );

/** "8:45 am", to the nearest five minutes. */
export function clockText(hour: number) {
  const minutes = Math.round((hour * 60) / 5) * 5;
  const h = Math.floor(minutes / 60);
  return `${h % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}
