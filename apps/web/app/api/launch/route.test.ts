// @vitest-environment node
import { prisma } from "@palmpocket/database";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

const sendMetaLead = vi.hoisted(() => vi.fn(async () => true));
vi.mock("@palmpocket/core", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@palmpocket/core")>()),
  sendMetaLead,
}));

describe.skipIf(!process.env.DATABASE_URL)(
  "POST /api/launch",
  { timeout: 120000 },
  () => {
    const tag = `r-${crypto.randomUUID().slice(0, 8)}`;
    const phone = `8${Math.floor(100000000 + Math.random() * 900000000)}`;
    beforeEach(() => sendMetaLead.mockClear());
    afterAll(async () => {
      await prisma.launchSignup.deleteMany({ where: { utmSource: tag } });
    });

    async function post(path: string, body: unknown) {
      const { POST } = path
        ? await import("./moment/route")
        : await import("./route");
      const res = await POST(
        new Request(`http://localhost/api/launch${path}`, {
          method: "POST",
          body: JSON.stringify(body),
        }),
      );
      return {
        status: res.status,
        json: (await res.json()) as Record<string, unknown>,
      };
    }

    it("saves a new number, tells Meta once, then saves the moments", async () => {
      const body = {
        phone,
        adVersion: "flight",
        attribution: { utmSource: tag },
        eventId: "evt-1",
      };
      const first = await post("", body);
      expect(first.json).toMatchObject({ ok: true, alreadyJoined: false });
      const again = await post("", body);
      expect(again.json).toEqual({ ok: true, alreadyJoined: true });
      expect(sendMetaLead).toHaveBeenCalledTimes(1);

      const moment = await post("/moment", {
        id: first.json.id,
        moments: ["TRAVEL", "WORK"],
      });
      expect(moment.status).toBe(200);
      const row = await prisma.launchSignup.findFirstOrThrow({
        where: { utmSource: tag },
      });
      expect(row).toMatchObject({
        phone: `+91${phone}`,
        adVersion: "flight",
        moments: ["TRAVEL", "WORK"],
      });
      expect(row.consentVersion).toMatch(/^launch-v1:/);
    });

    it("rejects a bad number and saves nothing for a bot", async () => {
      const bad = await post("", { phone: "12345" });
      expect(bad).toEqual({
        status: 400,
        json: { ok: false, reason: "INVALID_PHONE" },
      });
      const before = await prisma.launchSignup.count();
      const bot = await post("", { phone: "9876500001", owhp: "x" });
      expect(bot.json.ok).toBe(true);
      expect(await prisma.launchSignup.count()).toBe(before);
    });
  },
);
