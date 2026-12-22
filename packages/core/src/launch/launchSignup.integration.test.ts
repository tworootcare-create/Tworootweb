import { prisma } from "@palmpocket/database";
import { afterAll, describe, expect, it } from "vitest";
import { adVersionOf } from "./adVersions";
import {
  exportLaunchSignupsToCsv,
  joinLaunchList,
  listLaunchSignups,
  getLaunchListStats,
  saveLaunchMoments,
} from "./launchSignup";

describe("adVersionOf", () => {
  it("knows our ads and ignores anything else", () => {
    expect(adVersionOf("Gym ")).toBe("gym");
    expect(adVersionOf("constructor")).toBeNull();
    expect(adVersionOf(undefined)).toBeNull();
  });
});

describe.skipIf(!process.env.DATABASE_URL)(
  "launch list (integration)",
  { timeout: 120000 },
  () => {
    const tag = `t-${crypto.randomUUID().slice(0, 8)}`;
    const digits = `9${Math.floor(100000000 + Math.random() * 900000000)}`;
    const base = {
      adVersion: "gym" as const,
      consentVersion: "test",
      attribution: { utmSource: tag },
    };

    afterAll(async () => {
      await prisma.launchSignup.deleteMany({ where: { utmSource: tag } });
    });

    it("rejects numbers that aren't Indian mobiles", async () => {
      for (const phone of ["", "98765", "+14155552671"])
        expect(await joinLaunchList({ ...base, phone })).toEqual({
          ok: false,
          reason: "INVALID_PHONE",
        });
    });

    it("counts one number once, however it is typed or tapped", async () => {
      const spaced = `${digits.slice(0, 5)} ${digits.slice(5)}`;
      const results = await Promise.all([
        joinLaunchList({ ...base, phone: digits }),
        joinLaunchList({ ...base, phone: `+91 ${spaced}` }),
        joinLaunchList({ ...base, phone: `0${digits}` }),
      ]);
      const fresh = results.filter((r) => r.ok && !r.alreadyJoined);
      expect(fresh).toHaveLength(1);
      const { total } = await listLaunchSignups(
        { linkSource: tag },
        { skip: 0, take: 10 },
      );
      expect(total).toBe(1);
    });

    it("saves several moments, but only within an hour of joining", async () => {
      const row = await prisma.launchSignup.findFirstOrThrow({
        where: { utmSource: tag },
      });
      expect(await saveLaunchMoments(row.id, ["GYM", "TRAVEL", "GYM"])).toBe(
        true,
      );
      const stats = await getLaunchListStats();
      expect(stats.moments.map((m) => m.moment)).toEqual(
        expect.arrayContaining(["GYM", "TRAVEL"]),
      );
      const { total } = await listLaunchSignups(
        { linkSource: tag, moment: "TRAVEL" },
        { skip: 0, take: 10 },
      );
      expect(total).toBe(1);
      await prisma.launchSignup.update({
        where: { id: row.id },
        data: { submittedAt: new Date(Date.now() - 2 * 60 * 60_000) },
      });
      expect(await saveLaunchMoments(row.id, ["WORK"])).toBe(false);
      const csv = await exportLaunchSignupsToCsv({ linkSource: tag });
      expect(csv.split("\n")).toHaveLength(2);
      expect(csv).toContain(`+91${digits},Gym; Flights and trips,gym`);
    });

    it("puts someone who opted out back on the list when they rejoin", async () => {
      await prisma.launchSignup.updateMany({
        where: { utmSource: tag },
        data: { unsubscribedAt: new Date() },
      });
      await joinLaunchList({ ...base, phone: digits });
      const row = await prisma.launchSignup.findFirstOrThrow({
        where: { utmSource: tag },
      });
      expect(row.unsubscribedAt).toBeNull();
    });
  },
);
