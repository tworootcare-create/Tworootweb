-- Remove the Insiders program and the old name and email waitlist (owner,
-- 2026-12-22). Both are Onwei features; Palm & Pocket has the launch list.
-- Production had no rows in any of these tables.

-- Clear rows that use enum values about to go, so the casts below succeed.
DELETE FROM "WhatsAppMessage" WHERE "purpose" IN ('WAITLIST_JOINED', 'INSIDER_CODE');
DELETE FROM "WhatsAppTemplate" WHERE "purpose" IN ('WAITLIST_JOINED', 'INSIDER_CODE');
DELETE FROM "OrderDiscount" WHERE "kind" = 'INSIDER';
DELETE FROM "Shipment" WHERE "kind" = 'INSIDER_CARD';
-- An Insiders-only coupon would turn into one for everyone: switch it off.
UPDATE "Coupon" SET "isActive" = false, "audience" = 'SPECIFIC', "allowedContacts" = '{}' WHERE "audience" = 'INSIDERS';


-- Legal pages still on the starting copy: take out the Insider wording.
-- Sections staff have rewritten are left alone.
UPDATE "LegalSection"
SET "body" = replace("body", '- The first pre-order lap (Insider week) is open to Palm & Pocket Insiders only; the laps after it are open to everyone, and Insiders get their extra discount on top. A pre-order is paid in full', '- A pre-order is paid in full')
WHERE position('- The first pre-order lap (Insider week) is open to Palm & Pocket Insiders only; the laps after it are open to everyone, and Insiders get their extra discount on top. A pre-order is paid in full' in "body") > 0;
DELETE FROM "LegalSection"
WHERE "heading" = 'Insider codes' AND "body" = 'If you joined the Insiders list, you get a personal Insider code. It is yours alone: it only works when you are signed in with the email or phone number you joined with, and it cannot be shared, sold or exchanged for cash. The code does not expire, but the discount it gives may change over time, and some offers may not combine with it. We may withdraw a code if it is misused.';

-- AlterEnum
BEGIN;
CREATE TYPE "CouponAudience_new" AS ENUM ('EVERYONE', 'FIRST_ORDER', 'SPECIFIC');
ALTER TABLE "public"."Coupon" ALTER COLUMN "audience" DROP DEFAULT;
ALTER TABLE "Coupon" ALTER COLUMN "audience" TYPE "CouponAudience_new" USING ("audience"::text::"CouponAudience_new");
ALTER TYPE "CouponAudience" RENAME TO "CouponAudience_old";
ALTER TYPE "CouponAudience_new" RENAME TO "CouponAudience";
DROP TYPE "public"."CouponAudience_old";
ALTER TABLE "Coupon" ALTER COLUMN "audience" SET DEFAULT 'EVERYONE';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "OrderDiscountKind_new" AS ENUM ('COUPON', 'PREORDER');
ALTER TABLE "OrderDiscount" ALTER COLUMN "kind" TYPE "OrderDiscountKind_new" USING ("kind"::text::"OrderDiscountKind_new");
ALTER TYPE "OrderDiscountKind" RENAME TO "OrderDiscountKind_old";
ALTER TYPE "OrderDiscountKind_new" RENAME TO "OrderDiscountKind";
DROP TYPE "public"."OrderDiscountKind_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "ShipmentKind_new" AS ENUM ('ORDER', 'RETURN');
ALTER TABLE "Shipment" ALTER COLUMN "kind" TYPE "ShipmentKind_new" USING ("kind"::text::"ShipmentKind_new");
ALTER TYPE "ShipmentKind" RENAME TO "ShipmentKind_old";
ALTER TYPE "ShipmentKind_new" RENAME TO "ShipmentKind";
DROP TYPE "public"."ShipmentKind_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "WhatsAppPurpose_new" AS ENUM ('SIGN_IN_CODE', 'CAMPAIGN', 'PREORDER_RESERVED', 'PREORDER_BALANCE', 'PREORDER_CREDIT', 'ORDER_CONFIRMED', 'PREORDER_CONFIRMED', 'ORDER_SHIPPED', 'ORDER_OUT_FOR_DELIVERY', 'ORDER_DELIVERED', 'ORDER_CANCELLED', 'ORDER_REFUNDED', 'CHECKOUT_REMINDER');
ALTER TABLE "WhatsAppTemplate" ALTER COLUMN "purpose" TYPE "WhatsAppPurpose_new" USING ("purpose"::text::"WhatsAppPurpose_new");
ALTER TABLE "WhatsAppMessage" ALTER COLUMN "purpose" TYPE "WhatsAppPurpose_new" USING ("purpose"::text::"WhatsAppPurpose_new");
ALTER TYPE "WhatsAppPurpose" RENAME TO "WhatsAppPurpose_old";
ALTER TYPE "WhatsAppPurpose_new" RENAME TO "WhatsAppPurpose";
DROP TYPE "public"."WhatsAppPurpose_old";
COMMIT;

-- DropForeignKey
ALTER TABLE "InsiderCardAddress" DROP CONSTRAINT "InsiderCardAddress_waitlistEntryId_fkey";

-- DropForeignKey
ALTER TABLE "InsiderCode" DROP CONSTRAINT "InsiderCode_waitlistEntryId_fkey";

-- DropForeignKey
ALTER TABLE "InsiderRewardGrant" DROP CONSTRAINT "InsiderRewardGrant_ruleId_fkey";

-- DropForeignKey
ALTER TABLE "InsiderRewardGrant" DROP CONSTRAINT "InsiderRewardGrant_waitlistEntryId_fkey";

-- DropForeignKey
ALTER TABLE "Shipment" DROP CONSTRAINT "Shipment_insiderCardAddressId_fkey";

-- DropForeignKey
ALTER TABLE "WaitlistEntry" DROP CONSTRAINT "WaitlistEntry_invitedByEntryId_fkey";

-- DropForeignKey
ALTER TABLE "WhatsAppMessage" DROP CONSTRAINT "WhatsAppMessage_waitlistEntryId_fkey";

-- DropIndex
DROP INDEX "Shipment_insiderCardAddressId_isCurrent_idx";

-- DropIndex
DROP INDEX "WhatsAppMessage_waitlistEntryId_idx";

-- AlterTable
ALTER TABLE "Cart" DROP COLUMN "applyInsider";

-- AlterTable
ALTER TABLE "Coupon" DROP COLUMN "combinableWithInsider";

-- AlterTable
ALTER TABLE "EmailDelivery" DROP COLUMN "waitlistEntryId";

-- AlterTable
ALTER TABLE "Order" DROP COLUMN "insiderDiscount";

-- AlterTable
ALTER TABLE "PreorderCampaign" DROP COLUMN "insiderGiftVariantId";

-- AlterTable
ALTER TABLE "PreorderTier" DROP COLUMN "insidersOnly";

-- AlterTable
ALTER TABLE "Shipment" DROP COLUMN "insiderCardAddressId";

-- AlterTable
ALTER TABLE "SiteSetting" DROP COLUMN "publicLaunchAt";

-- AlterTable
ALTER TABLE "WhatsAppMessage" DROP COLUMN "waitlistEntryId";

-- DropTable
DROP TABLE "InsiderCardAddress";

-- DropTable
DROP TABLE "InsiderCode";

-- DropTable
DROP TABLE "InsiderRewardGrant";

-- DropTable
DROP TABLE "InsiderRewardRule";

-- DropTable
DROP TABLE "InsiderSetting";

-- DropTable
DROP TABLE "InsiderTier";

-- DropTable
DROP TABLE "InsiderUpdate";

-- DropTable
DROP TABLE "WaitlistEntry";

-- DropEnum
DROP TYPE "InsiderJoinMode";

-- DropEnum
DROP TYPE "InsiderJoinStatus";

-- DropEnum
DROP TYPE "InsiderRewardType";

-- DropEnum
DROP TYPE "InsiderStackMode";

