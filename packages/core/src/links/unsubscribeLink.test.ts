import { describe, expect, it } from "vitest";
import {
  createUnsubscribeToken,
  verifyUnsubscribeToken,
} from "./unsubscribeLink";

const SECRET = "a-long-enough-test-secret-value-123";

describe("unsubscribe links", () => {
  it("verifies its own token and refuses another purpose", () => {
    const token = createUnsubscribeToken("newsletter", "sub_1", SECRET);
    expect(verifyUnsubscribeToken("newsletter", token, SECRET)).toEqual({
      ok: true,
      id: "sub_1",
    });
    expect(verifyUnsubscribeToken("email", token, SECRET)).toEqual({
      ok: false,
      reason: "INVALID",
    });
  });

  it("refuses a changed id and an expired link", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    const token = createUnsubscribeToken("email", "abc", SECRET, now);
    const forged = token.replace(/^abc/, "abd");
    expect(verifyUnsubscribeToken("email", forged, SECRET).ok).toBe(false);
    const later = new Date("2032-01-01T00:00:00Z");
    expect(verifyUnsubscribeToken("email", token, SECRET, later)).toEqual({
      ok: false,
      reason: "EXPIRED",
    });
  });

  it("throws without a long enough secret", () => {
    expect(() => createUnsubscribeToken("email", "abc", "short")).toThrow();
  });
});
