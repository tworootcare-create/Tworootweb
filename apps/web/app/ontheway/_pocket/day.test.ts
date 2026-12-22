import { describe, expect, it } from "vitest";
import {
  angleOf,
  clockText,
  DAY_END,
  DAY_START,
  hourAt,
  hourNow,
  stopAt,
} from "./day";

describe("the day on the dial", () => {
  it("turns a finger's place back into the hour it points at", () => {
    for (const hour of [7, 8.75, 14.5, 19.25, 22]) {
      const a = (angleOf(hour) * Math.PI) / 180;
      expect(hourAt(Math.sin(a) * 90, -Math.cos(a) * 90)).toBeCloseTo(hour);
    }
  });

  it("stops at the ends of the day instead of going into the night", () => {
    expect(hourAt(-10, 90)).toBe(DAY_START);
    expect(hourAt(10, 90)).toBe(DAY_END);
  });

  it("starts at the visitor's own time, resting at AM or PM at night", () => {
    expect(hourNow(new Date(2026, 11, 22, 13, 30))).toBe(13.5);
    expect(hourNow(new Date(2026, 11, 22, 3, 10))).toBe(DAY_START);
    expect(hourNow(new Date(2026, 11, 22, 23, 50))).toBe(DAY_END);
  });

  it("shows the closest moment and a readable time", () => {
    expect(stopAt(9.2).line).toMatch(/metro/);
    expect(clockText(8.75)).toBe("8:45 am");
    expect(clockText(11.999)).toBe("12:00 pm");
    expect(clockText(21 + 37 / 60)).toBe("9:37 pm");
    expect(clockText(22)).toBe("10:00 pm");
  });
});
