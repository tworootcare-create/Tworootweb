import { describe, expect, it } from "vitest";
import { angleOf, clockText, DAY_END, DAY_START, hourAt, stopAt } from "./day";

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

  it("shows the closest moment and a readable time", () => {
    expect(stopAt(9.2).line).toMatch(/metro/);
    expect(clockText(8.75)).toBe("8:45 am");
    expect(clockText(11.99)).toBe("12:00 pm");
    expect(clockText(22)).toBe("10:00 pm");
  });
});
