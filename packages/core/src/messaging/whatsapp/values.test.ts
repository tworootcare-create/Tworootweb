import { describe, expect, it } from "vitest";
import {
  WHATSAPP_PURPOSE_LIST,
  buildTemplateParams,
  isAllowedVariable,
  sampleValuesFor,
} from "./purposes";
import { checkWhatsAppTemplate } from "./templates";
import {
  WHATSAPP_VALUES,
  fixedTextEntry,
  labelOfEntry,
  shortIndianDate,
  whatsAppValue,
} from "./values";

const base = {
  gupshupTemplateId: "",
  templateName: "",
  language: "en",
  headerType: "NONE" as const,
  headerImageUrl: null,
  previewText: "",
  isActive: false,
};

describe("the one list of WhatsApp values", () => {
  it("has a label, sample and unique key for every value", () => {
    const keys = WHATSAPP_VALUES.map((v) => v.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const value of WHATSAPP_VALUES) {
      expect(value.label).not.toBe("");
      expect(value.sample).not.toBe("");
    }
  });

  it("only lists values each message has a sample for", () => {
    for (const info of WHATSAPP_PURPOSE_LIST) {
      for (const key of info.available) expect(whatsAppValue(key)).toBeTruthy();
      const samples = sampleValuesFor(info.purpose);
      expect(Object.keys(samples).sort()).toEqual([...info.available].sort());
    }
  });

  it("lets an order message use order values and links, not the sign-in code", () => {
    for (const key of [
      "firstName",
      "orderNumber",
      "siteLink",
      "preorderDate",
    ]) {
      expect(isAllowedVariable("ORDER_CONFIRMED", key)).toBe(true);
    }
    expect(isAllowedVariable("ORDER_CONFIRMED", "code")).toBe(false);
    expect(isAllowedVariable("SIGN_IN_CODE", "firstName")).toBe(false);
  });

  it("formats dates the Indian way", () => {
    expect(shortIndianDate(new Date("2026-12-09T20:00:00Z"))).toBe("10 Dec");
  });
});

describe("same text for everyone", () => {
  it("fills the typed text, cleaned", () => {
    expect(
      buildTemplateParams(["firstName", fixedTextEntry("  see you\nsoon ")], {
        firstName: "Priya",
      }),
    ).toEqual(["Priya", "see you soon"]);
    expect(labelOfEntry(fixedTextEntry("hello"))).toBe("hello");
  });

  it("is refused for sign-in codes and when left empty", () => {
    expect(isAllowedVariable("SIGN_IN_CODE", fixedTextEntry("hi"))).toBe(false);
    expect(
      checkWhatsAppTemplate({
        ...base,
        purpose: "ORDER_CONFIRMED",
        variables: ["firstName", fixedTextEntry("  ")],
      }),
    ).toBe("Type the text for every blank set to “Same text for everyone”.");
  });

  it("names a value that doesn't fit the message", () => {
    expect(
      checkWhatsAppTemplate({
        ...base,
        purpose: "ORDER_CONFIRMED",
        variables: ["code"],
      }),
    ).toBe("“The 6-digit sign-in code” can't be filled in for this message.");
  });
});
