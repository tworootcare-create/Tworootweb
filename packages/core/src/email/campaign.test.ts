import { describe, expect, it } from "vitest";
import { prepareCampaignHtml } from "./campaignHtml";
import { emailSelectionLabel } from "./campaignShared";
import {
  emailAllowed,
  emailContactMatches,
  type EmailContact,
} from "./contacts";
import { emailValuesFor } from "./campaign";

const JAN = new Date("2026-01-10T06:00:00Z");

function contact(parts: Partial<EmailContact> = {}): EmailContact {
  return {
    key: "a@example.test",
    name: "Priya Sharma",
    suppressed: false,
    customer: null,
    subscriber: null,
    ...parts,
  };
}
const customer = (orders = 0) => ({
  id: "c1",
  joinedAt: JAN,
  orders,
  preorders: 0,
});
const subscriber = (
  o: { consented?: boolean; unsubscribed?: boolean } = {},
) => ({
  id: "s1",
  joinedAt: JAN,
  consented: o.consented ?? true,
  unsubscribed: o.unsubscribed ?? false,
});

describe("who may get an email", () => {
  it("offers: consented subscribers, never anyone unsubscribed", () => {
    expect(
      emailAllowed(contact({ subscriber: subscriber() }), "MARKETING"),
    ).toBe(true);
    expect(
      emailAllowed(
        contact({ subscriber: subscriber({ consented: false }) }),
        "MARKETING",
      ),
    ).toBe(false);
    expect(emailAllowed(contact({ customer: customer(3) }), "MARKETING")).toBe(
      false,
    );
    expect(
      emailAllowed(
        contact({ subscriber: subscriber(), suppressed: true }),
        "MARKETING",
      ),
    ).toBe(false);
    expect(
      emailAllowed(
        contact({ subscriber: subscriber({ unsubscribed: true }) }),
        "MARKETING",
      ),
    ).toBe(false);
  });

  it("service: buyers, even if they unsubscribed from offers", () => {
    expect(
      emailAllowed(
        contact({ customer: customer(1), suppressed: true }),
        "SERVICE",
      ),
    ).toBe(true);
    expect(emailAllowed(contact({ customer: customer(0) }), "SERVICE")).toBe(
      false,
    );
    expect(emailAllowed(contact({ subscriber: subscriber() }), "SERVICE")).toBe(
      false,
    );
  });
});

describe("emailContactMatches", () => {
  const buyer = contact({ customer: customer(2) });
  it("filters by group, date and search", () => {
    expect(emailContactMatches(buyer, { group: "customers" })).toBe(true);
    expect(emailContactMatches(buyer, { group: "bought" })).toBe(true);
    expect(emailContactMatches(buyer, { group: "notBought" })).toBe(false);
    expect(emailContactMatches(buyer, { group: "subscribers" })).toBe(false);
    expect(
      emailContactMatches(buyer, { group: "all", from: "2026-01-11" }),
    ).toBe(false);
    expect(emailContactMatches(buyer, { group: "all", to: "2026-01-10" })).toBe(
      true,
    );
    expect(
      emailContactMatches(buyer, { group: "all", q: "example.test" }),
    ).toBe(true);
    expect(emailContactMatches(buyer, { group: "all", q: "rahul" })).toBe(
      false,
    );
  });
});

describe("emailValuesFor", () => {
  it("fills names with a fallback", () => {
    expect(emailValuesFor(contact({ name: "" }))).toEqual({
      first_name: "there",
      full_name: "there",
    });
    expect(emailValuesFor(contact()).first_name).toBe("Priya");
  });
});

describe("prepareCampaignHtml", () => {
  it("connects uploaded images and passes a clean email", () => {
    const { html, check } = prepareCampaignHtml({
      html: '<p>Hi {{first_name}}</p><img src="hero.jpg" alt="Mat"><a href="https://www.palmandpocket.com">Shop</a>',
      images: { "hero.jpg": "https://blob.test/hero.jpg" },
      kind: "SERVICE",
    });
    expect(html).toContain('src="https://blob.test/hero.jpg"');
    expect(check.problems).toEqual([]);
    expect(check.warnings).toEqual([]);
  });

  it("blocks missing images and unknown blanks", () => {
    const { check } = prepareCampaignHtml({
      html: '<p>Hi {{name}}</p><img src="hero.jpg">',
      images: {},
      kind: "MARKETING",
      subject: "For {{FNAME}}",
    });
    expect(check.problems).toHaveLength(2);
    expect(check.problems[0]).toContain("{{name}}, {{FNAME}}");
    expect(check.problems[1]).toContain("hero.jpg");
    expect(check.warnings.join(" ")).toContain("no description");
    expect(check.notes.join(" ")).toContain("unsubscribe line");
  });

  it("warns about size, http links and empty links", () => {
    const { check } = prepareCampaignHtml({
      html: `<p>${"x".repeat(110_000)}</p><a href="http://a.test">a</a><a href="#">b</a>`,
      images: {},
      kind: "SERVICE",
    });
    const all = check.warnings.join(" ");
    expect(all).toContain("100KB");
    expect(all).toContain("http://");
    expect(all).toContain("go nowhere");
  });

  it("calls an empty file empty", () => {
    expect(
      prepareCampaignHtml({
        html: "<script>x</script>",
        images: {},
        kind: "SERVICE",
      }).check.problems[0],
    ).toContain("empty");
  });
});

describe("emailSelectionLabel", () => {
  it("describes a filter", () => {
    expect(
      emailSelectionLabel({
        mode: "filter",
        filter: { group: "customers", from: "2026-12-01" },
        except: ["a@x.test"],
      }),
    ).toBe("Customers, joined from 2026-12-01, minus 1 unticked");
  });
});
