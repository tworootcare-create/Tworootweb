import { hashPassword, verifyPassword } from "@palmpocket/auth";
import { prisma } from "@palmpocket/database";
import { writeAuditLog } from "../admin/auditLog";
import type { AuditActor } from "../admin/types";
import type { CreateStaffUserInput, UpdateStaffUserInput } from "./types";

export async function createStaffUser(
  input: CreateStaffUserInput,
  actor: AuditActor,
) {
  const passwordHash = await hashPassword(input.initialPassword);

  const staffUser = await prisma.staffUser.create({
    data: {
      email: input.email,
      name: input.name,
      passwordHash,
    },
  });

  // Never log the password hash, redact it from the audit trail even
  // though it isn't the plaintext.
  await writeAuditLog({
    staffUserId: actor.staffUserId,
    action: "staffUser.create",
    entityType: "StaffUser",
    entityId: staffUser.id,
    afterState: { email: staffUser.email, name: staffUser.name },
  });

  return staffUser;
}

export async function updateStaffUser(
  id: string,
  input: UpdateStaffUserInput,
  actor: AuditActor,
) {
  if (id === actor.staffUserId && input.isActive === false) {
    throw new Error(
      "self-deactivate: You can't deactivate your own account, ask another admin to do it.",
    );
  }

  const before = await prisma.staffUser.findUniqueOrThrow({ where: { id } });

  const passwordHash = input.resetPassword
    ? await hashPassword(input.resetPassword)
    : undefined;

  const staffUser = await prisma.staffUser.update({
    where: { id },
    data: {
      name: input.name,
      isActive: input.isActive,
      passwordHash,
    },
  });

  await writeAuditLog({
    staffUserId: actor.staffUserId,
    action: "staffUser.update",
    entityType: "StaffUser",
    entityId: staffUser.id,
    beforeState: { name: before.name, isActive: before.isActive },
    afterState: {
      name: staffUser.name,
      isActive: staffUser.isActive,
      passwordReset: Boolean(input.resetPassword),
    },
  });

  return staffUser;
}

/** The shortest password staff can choose for themselves. */
export const MIN_STAFF_PASSWORD = 10;

export type ChangePasswordResult =
  { ok: true } | { ok: false; reason: "WRONG_CURRENT" | "TOO_SHORT" | "SAME" };

/**
 * A signed-in staff member changes their own password. Only a scrambled copy
 * (hash) is saved, in the database. Call after the sign-in rate limit, since a
 * wrong current password is a guess like any other.
 */
export async function changeOwnPassword(
  staffUserId: string,
  input: { currentPassword: string; newPassword: string },
): Promise<ChangePasswordResult> {
  if (input.newPassword.length < MIN_STAFF_PASSWORD)
    return { ok: false, reason: "TOO_SHORT" };
  const staffUser = await prisma.staffUser.findUniqueOrThrow({
    where: { id: staffUserId },
    select: { passwordHash: true },
  });
  if (!(await verifyPassword(input.currentPassword, staffUser.passwordHash)))
    return { ok: false, reason: "WRONG_CURRENT" };
  if (input.newPassword === input.currentPassword)
    return { ok: false, reason: "SAME" };

  const passwordHash = await hashPassword(input.newPassword);
  await prisma.$transaction(async (tx) => {
    await tx.staffUser.update({
      where: { id: staffUserId },
      data: { passwordHash },
    });
    await writeAuditLog(
      {
        staffUserId,
        action: "staffUser.passwordChange",
        entityType: "StaffUser",
        entityId: staffUserId,
        afterState: { passwordChanged: true },
      },
      tx,
    );
  });
  return { ok: true };
}
