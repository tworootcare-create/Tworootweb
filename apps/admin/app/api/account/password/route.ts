import {
  changeOwnPassword,
  checkStaffLoginRateLimit,
  getClientIp,
  MIN_STAFF_PASSWORD,
} from "@palmpocket/core";
import { prisma } from "@palmpocket/database";
import { NextResponse } from "next/server";
import { z } from "zod";
import { defineAdminRoute } from "../../_lib/defineAdminRoute";

const bodySchema = z.object({
  currentPassword: z.string().min(1, { error: "Enter your current password." }),
  newPassword: z.string(),
});

const MESSAGES = {
  WRONG_CURRENT: "Your current password isn’t right.",
  TOO_SHORT: `Use at least ${MIN_STAFF_PASSWORD} characters for the new password.`,
  SAME: "The new password is the same as the old one.",
} as const;

/** A signed-in staff member changes their own password. */
export const POST = defineAdminRoute(
  { body: bodySchema },
  async ({ request, staff, body }) => {
    // A wrong current password is a guess, so it counts like a sign-in try.
    const me = await prisma.staffUser.findUniqueOrThrow({
      where: { id: staff.staffUserId },
      select: { email: true },
    });
    const { allowed } = await checkStaffLoginRateLimit(
      me.email,
      getClientIp(request),
    );
    if (!allowed)
      return NextResponse.json(
        {
          ok: false,
          error: "Too many tries. Wait a few minutes and try again.",
        },
        { status: 429 },
      );

    const result = await changeOwnPassword(staff.staffUserId, body);
    if (!result.ok)
      return NextResponse.json(
        { ok: false, error: MESSAGES[result.reason] },
        { status: 400 },
      );
    return NextResponse.json({ ok: true });
  },
);
