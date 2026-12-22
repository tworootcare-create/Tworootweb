import { describe, expect, it, vi } from "vitest";
import { renderCustomerWelcomeEmail } from "./customerWelcomeEmail";
import {
  ConsoleEmailSender,
  ResendEmailSender,
  createEmailSender,
  sendEmailSafely,
} from "../sender/emailSender";

const EM_DASH = String.fromCharCode(0x2014);

describe("renderCustomerWelcomeEmail", () => {
  it("works without a name and links to the collection", () => {
    const email = renderCustomerWelcomeEmail();
    expect(email.text).toContain("Hey,");
    expect(email.html).toContain(
      "https://www.palmandpocket.com/collection/all",
    );
    expect(email.html + email.text + email.subject).not.toContain(EM_DASH);
  });
});

describe("email senders", () => {
  it("falls back to console without an api key", () => {
    expect(createEmailSender({})).toBeInstanceOf(ConsoleEmailSender);
    expect(createEmailSender({ RESEND_API_KEY: "k" })).toBeInstanceOf(
      ResendEmailSender,
    );
  });

  it("posts to resend with the expected payload", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    await new ResendEmailSender(
      "k",
      "Palm & Pocket <info@palmandpocket.com>",
    ).send("a@b.co", {
      subject: "s",
      html: "<p>h</p>",
      text: "t",
    });
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe("https://api.resend.com/emails");
    expect(JSON.parse(init.body)).toMatchObject({
      to: ["a@b.co"],
      subject: "s",
      from: "Palm & Pocket <info@palmandpocket.com>",
    });
    vi.unstubAllGlobals();
  });

  it("sendEmailSafely swallows provider errors", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const ok = await sendEmailSafely(
      "a@b.co",
      { subject: "s", html: "h", text: "t" },
      {
        send: async () => {
          throw new Error("boom");
        },
      },
    );
    expect(ok).toBe(false);
    errorSpy.mockRestore();
  });
});
