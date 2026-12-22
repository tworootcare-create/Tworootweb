import { describe, expect, it } from "vitest";
import {
  campaignParams,
  checkCampaignFill,
  cleanFillText,
  fillTemplateText,
  sampleCampaignParams,
  suggestCampaignFill,
} from "./campaign";
import { selectionLabel } from "./campaignFill";
import {
  contactMatches,
  marketingAllowed,
  sendAllowed,
  type WhatsAppContact,
} from "./contacts";

const member = { fullName: "Priya Sharma" };
const context = { siteUrl: "https://www.palmandpocket.com/" };

const approved = {
  status: "APPROVED",
  category: "UTILITY",
  header: "NONE" as const,
  bodyValues: 2,
  buttonValues: 1,
};

describe("WhatsApp send from admin: blanks", () => {
  it("suggests their name, then text to type", () => {
    expect(suggestCampaignFill({ bodyValues: 2, buttonValues: 1 })).toEqual([
      { kind: "firstName" },
      { kind: "text", text: "" },
      { kind: "text", text: "" },
    ]);
  });

  it("fills each person's own values in Gupshup order", () => {
    const params = campaignParams(
      [
        { kind: "firstName" },
        { kind: "fullName" },
        { kind: "text", text: " Sat\n7 am " },
      ],
      member,
      context,
    );
    expect(params).toEqual(["Priya", "Priya Sharma", "Sat 7 am"]);
  });

  it("sends nothing when a value is missing", () => {
    expect(
      campaignParams([{ kind: "fullName" }], { fullName: "" }, context),
    ).toBeNull();
    expect(
      campaignParams([{ kind: "orderNumber" }], member, context),
    ).toBeNull();
    expect(
      campaignParams([{ kind: "text", text: "  " }], member, context),
    ).toBeNull();
  });

  it("checks the template and blanks before sending", () => {
    const fill = [
      { kind: "firstName" as const },
      { kind: "text" as const, text: "Sat" },
      { kind: "text" as const, text: "PNP1002" },
    ];
    expect(checkCampaignFill(approved, fill, null)).toBeNull();
    expect(
      checkCampaignFill({ ...approved, status: "PENDING" }, fill, null),
    ).toMatch(/approved/);
    expect(
      checkCampaignFill(
        { ...approved, category: "AUTHENTICATION" },
        fill,
        null,
      ),
    ).toMatch(/utility and marketing/);
    expect(
      checkCampaignFill({ ...approved, header: "IMAGE" }, fill, null),
    ).toMatch(/image/);
    expect(checkCampaignFill(approved, fill.slice(1), null)).toMatch(
      /every blank/,
    );
    expect(
      checkCampaignFill(
        { ...approved, bodyValues: 1, buttonValues: 0 },
        [{ kind: "text", text: "" }],
        null,
      ),
    ).toMatch(/Type the text/);
  });

  it("previews with sample values", () => {
    const values = sampleCampaignParams([
      { kind: "firstName" },
      { kind: "text", text: "Sat" },
    ]);
    expect(fillTemplateText("Hi {{1}}, see you {{2}}. {{3}}", values)).toBe(
      "Hi Priya, see you Sat. {{3}}",
    );
    expect(cleanFillText("a\t\tb    c")).toBe("a b c");
  });
});

const day = (iso: string) => new Date(iso);
function contact(over: Partial<WhatsAppContact> = {}): WhatsAppContact {
  return {
    key: "+919812345678",
    name: "Priya Sharma",
    customer: null,
    ...over,
  };
}
const customerPart = {
  id: "c1",
  joinedAt: day("2026-12-10T06:00:00Z"),
  orders: 0,
  preorders: 0,
  marketingConsent: false,
  latestOrder: null,
};

describe("WhatsApp send: who gets it", () => {
  it("filters buyers, browsers and pre-orders", () => {
    const shopper = contact({ customer: { ...customerPart, orders: 2 } });
    const browser = contact({ customer: customerPart });
    const run = (group: Parameters<typeof contactMatches>[1]["group"]) =>
      [shopper, browser].map((c) => contactMatches(c, { group }));
    expect(run("all")).toEqual([true, true]);
    expect(run("bought")).toEqual([true, false]);
    expect(run("notBought")).toEqual([false, true]);
    expect(run("preorder")).toEqual([false, false]);
    expect(
      contactMatches(
        contact({ customer: { ...customerPart, orders: 1, preorders: 1 } }),
        { group: "preorder" },
      ),
    ).toBe(true);
  });

  it("filters by join date (India time) and by name or number", () => {
    const person = contact({ customer: customerPart });
    expect(contactMatches(person, { group: "all", from: "2026-12-10" })).toBe(
      true,
    );
    expect(contactMatches(person, { group: "all", from: "2026-12-11" })).toBe(
      false,
    );
    expect(contactMatches(person, { group: "all", to: "2026-12-09" })).toBe(
      false,
    );
    expect(contactMatches(person, { group: "all", q: "priya" })).toBe(true);
    expect(contactMatches(person, { group: "all", q: "98123" })).toBe(true);
    expect(contactMatches(person, { group: "all", q: "rahul" })).toBe(false);
  });

  it("sends marketing only to people who agreed", () => {
    expect(marketingAllowed(contact({ customer: customerPart }))).toBe(false);
    expect(
      marketingAllowed(
        contact({ customer: { ...customerPart, marketingConsent: true } }),
      ),
    ).toBe(true);
  });

  it("sends utility messages to buyers only", () => {
    expect(sendAllowed(contact({ customer: customerPart }), "UTILITY")).toBe(
      false,
    );
    expect(
      sendAllowed(
        contact({ customer: { ...customerPart, orders: 1 } }),
        "UTILITY",
      ),
    ).toBe(true);
  });

  it("fills order values from their latest order, or leaves them out", () => {
    const order = {
      number: "PNP1021",
      status: "confirmed",
      total: "₹4,150",
      items: "Palm & Pocket Flow Hot-shot x 1",
    };
    const buyer = { fullName: "Rahul Verma", order };
    expect(
      campaignParams(
        [
          { kind: "firstName" },
          { kind: "orderNumber" },
          { kind: "orderStatus" },
          { kind: "orderItems" },
          { kind: "orderTotal" },
          { kind: "orderLink" },
        ],
        buyer,
        context,
      ),
    ).toEqual([
      "Rahul",
      "PNP1021",
      "confirmed",
      "Palm & Pocket Flow Hot-shot x 1",
      "₹4,150",
      "https://www.palmandpocket.com/account/orders/PNP1021",
    ]);
    expect(
      campaignParams(
        [{ kind: "orderNumber" }],
        { ...buyer, order: null },
        context,
      ),
    ).toBe(null);
  });

  it("describes the selection in plain words", () => {
    expect(
      selectionLabel({ mode: "filter", filter: { group: "bought" } }),
    ).toBe("Bought something");
    expect(
      selectionLabel({
        mode: "filter",
        filter: { group: "all", from: "2026-11-01", q: "Priya" },
        except: ["a", "a", "b"],
      }),
    ).toBe(
      'Everyone, joined from 2026-11-01, matching "Priya", minus 2 unticked',
    );
    expect(selectionLabel({ mode: "picked", keys: ["a"] })).toBe(
      "1 picked person",
    );
  });
});
