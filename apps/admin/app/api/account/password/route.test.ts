// @vitest-environment node
import {
  createStaffSessionToken,
  hashPassword,
  STAFF_SESSION_COOKIE_NAME,
  verifyPassword,
} from "@palmpocket/auth";
import { prisma } from "@palmpocket/database";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

process.env.ADMIN_SESSION_JWT_SECRET ??= "test-admin-session-secret";

describe.skipIf(!process.env.DATABASE_URL)(
  "POST /api/account/password",
  { timeout: 30000 },
  () => {
    let staffUserId: string;
    let cookie: string;

    beforeAll(async () => {
      const staffUser = await prisma.staffUser.create({
        data: {
          email: `test-own-pw-${crypto.randomUUID()}@example.com`,
          passwordHash: await hashPassword("old password 123"),
          name: "Test Staff",
        },
      });
      staffUserId = staffUser.id;
      const token = await createStaffSessionToken(
        { staffUserId },
        process.env.ADMIN_SESSION_JWT_SECRET!,
      );
      cookie = `${STAFF_SESSION_COOKIE_NAME}=${token}`;
    });

    afterAll(async () => {
      await prisma.auditLog.deleteMany({ where: { entityId: staffUserId } });
      await prisma.staffUser.delete({ where: { id: staffUserId } });
    });

    const send = async (body: unknown, withCookie = true) => {
      const { POST } = await import("./route");
      return POST(
        new Request("http://localhost/api/account/password", {
          method: "POST",
          headers: withCookie ? { cookie } : {},
          body: JSON.stringify(body),
        }),
      );
    };

    it("needs a signed-in staff member", async () => {
      const res = await send({ currentPassword: "x", newPassword: "y" }, false);
      expect(res.status).toBe(401);
    });

    it("refuses a wrong current password", async () => {
      const res = await send({
        currentPassword: "not my password",
        newPassword: "brand new password",
      });
      expect(res.status).toBe(400);
      expect(await res.json()).toMatchObject({ ok: false });
    });

    it("saves the new password in the database", async () => {
      const res = await send({
        currentPassword: "old password 123",
        newPassword: "brand new password",
      });
      expect(await res.json()).toEqual({ ok: true });
      const saved = await prisma.staffUser.findUniqueOrThrow({
        where: { id: staffUserId },
      });
      expect(
        await verifyPassword("brand new password", saved.passwordHash),
      ).toBe(true);
    });
  },
);
