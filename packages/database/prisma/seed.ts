import bcrypt from "bcryptjs";
import { prisma } from "../src/client";

// First-time set-up for an empty database: permissions, the owner's admin
// login and the site settings. Safe to run again, it never overwrites. Run it
// with `prisma db seed` (it loads packages/database/.env). Products, photos
// and page copy are added by staff in admin, never here.

const SALT_ROUNDS = 12;

// The full catalog of permission keys the admin app checks against
// (apps/admin/app/api/_lib/requireStaffSession.ts). The bootstrapped
// super-admin (packages/auth/src/rbac/getStaffPermissions.ts) gets every
// row in this table automatically, if this table were empty, the
// super-admin would have *no* permissions despite the "gets every
// permission automatically" rule in docs/ARCHITECTURE.md, so these rows
// must exist for that rule to actually mean anything. Every other staff
// user gets permissions only via an assigned Role, see apps/admin's
// /staff and /roles pages (packages/core/src/staff/*.ts).
const PERMISSION_KEYS = [
  "category:create",
  "category:update",
  "product:create",
  "product:update",
  "product:delete",
  "productVariant:create",
  "productVariant:update",
  "productImage:manage",
  "inventory:view",
  "inventory:adjust",
  "order:view",
  "order:updateStatus",
  "order:refund",
  "return:view",
  "return:approve",
  "return:reject",
  "payment:view",
  "coupon:create",
  "coupon:update",
  "discountRule:create",
  "discountRule:update",
  "staffUser:create",
  "staffUser:update",
  "role:create",
  "role:update",
  "staffUserRole:assign",
  "review:moderate",
  "review:createManual",
  "review:feature",
  "faq:create",
  "faq:update",
  "faq:delete",
  "content:manage",
  "customer:view",
  "auditLog:view",
  "newsletter:view",
  "newsletter:manage",
  "dsr:view",
  "dsr:updateStatus",
  "consentLog:view",
  "waitlist:view",
  "waitlist:manage",
  "settings:view",
  "settings:manage",
  "invoice:manage",
] as const;

async function seedPermissions() {
  for (const key of PERMISSION_KEYS) {
    await prisma.permission.upsert({
      where: { key },
      update: {},
      create: { key },
    });
  }
}

async function seedSuperAdmin() {
  const email = process.env.SUPERADMIN_EMAIL;
  const initialPassword = process.env.SUPERADMIN_INITIAL_PASSWORD;

  if (!email || !initialPassword) {
    console.log(
      "SUPERADMIN_EMAIL / SUPERADMIN_INITIAL_PASSWORD not set, skipping super-admin seed.",
    );
    return;
  }

  const passwordHash = await bcrypt.hash(initialPassword, SALT_ROUNDS);

  await prisma.staffUser.upsert({
    where: { email },
    update: {},
    create: {
      email,
      passwordHash,
      name: "Super Admin",
    },
  });
}

async function seedSiteSetting() {
  await prisma.siteSetting.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      siteMode: "WAITLIST",
      // Not shown anywhere while showCountdown is off. No date is agreed yet.
      launchAt: new Date("2027-03-01T00:00:00+05:30"),
      showCountdown: false,
      allowInternationalPhone: false,
      companyName: "Tworoot Care",
      registeredAddress:
        "A-5, Agra Road, Krishna Vatika, Jaipur, Rajasthan 302031",
      contactEmail: "info@palmandpocket.com",
    },
  });
}

async function main() {
  await seedPermissions();
  await seedSuperAdmin();
  await seedSiteSetting();
  console.log("Seed complete.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
