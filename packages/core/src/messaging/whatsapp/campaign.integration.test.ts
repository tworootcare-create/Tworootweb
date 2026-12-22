import { prisma } from "@palmpocket/database";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  createCampaign,
  getCampaignWhatsAppStats,
  planCampaign,
  sendCampaignBatch,
  undeliverablePhones,
} from "./campaign";
import { recordWhatsAppMarketingConsent } from "./marketingConsent";
import { deliverTemplate } from "./send";
import { applyGupshupStatus } from "./webhook";

const config = {
  apiKey: "test-key",
  appName: "TestApp",
  sourceNumber: "919000000000",
};
const context = {
  siteUrl: "https://www.palmandpocket.com",
};

describe.skipIf(!process.env.DATABASE_URL)(
  "WhatsApp campaigns (dev DB)",
  { timeout: 30000 },
  () => {
    const tag = crypto.randomUUID().slice(0, 8);
    const templateName = `test_campaign_${tag}`;
    const phones: string[] = [];
    const customerIds: string[] = [];
    let staffId: string;

    async function member(name: string | null) {
      const phone = `+9196${String(Math.floor(Math.random() * 1e8)).padStart(8, "0")}`;
      phones.push(phone);
      const row = await prisma.customer.create({ data: { phone, name } });
      customerIds.push(row.id);
      await recordWhatsAppMarketingConsent(row.id);
      return { ...row, phone };
    }

    beforeAll(async () => {
      const staff = await prisma.staffUser.create({
        data: {
          email: `campaign-staff-${tag}@example.com`,
          passwordHash: "x",
          name: "Campaign Staff",
        },
      });
      staffId = staff.id;
      await member("Ready One");
      await member(null);
      const stopped = await member("Said Stop");
      await prisma.whatsAppOptOut.create({
        data: { phone: stopped.phone, source: "reply_stop" },
      });
    });

    afterAll(async () => {
      await prisma.whatsAppMessage.deleteMany({
        where: { phone: { in: phones } },
      });
      await prisma.whatsAppCampaign.deleteMany({ where: { templateName } });
      await prisma.whatsAppOptOut.deleteMany({
        where: { phone: { in: phones } },
      });
      await prisma.consentLog.deleteMany({
        where: { customerId: { in: customerIds } },
      });
      await prisma.customer.deleteMany({ where: { id: { in: customerIds } } });
      await prisma.auditLog.deleteMany({ where: { staffUserId: staffId } });
      await prisma.staffUser.delete({ where: { id: staffId } });
    });

    it("plans, sends, skips STOP and missing names, and finds repeats", async () => {
      const selection = { mode: "picked" as const, keys: phones.slice(0, 3) };
      const fill = [
        { kind: "firstName" as const },
        { kind: "fullName" as const },
      ];
      const plan = await planCampaign({
        selection,
        templateName,
        category: "MARKETING",
        fill,
        context,
        allowRepeat: false,
      });
      expect(plan).toMatchObject({ matched: 3, optedOut: 1, missingValue: 1 });
      expect(plan.keys).toEqual([phones[0]]);

      const campaign = await createCampaign(
        {
          template: {
            id: "tpl-1",
            name: templateName,
            category: "MARKETING",
            language: "en",
            bodyText: "Hi {{1}}, this is for {{2}}",
          },
          fill: [{ kind: "firstName" }, { kind: "fullName" }],
          headerImageUrl: null,
          selection,
          plannedCount: plan.keys.length,
        },
        { staffUserId: staffId },
      );

      const sentParams: string[] = [];
      // Sends to all three: the batch checks STOP and missing names again.
      const result = await sendCampaignBatch(
        campaign.id,
        phones.slice(0, 3),
        context,
        {
          config,
          fetchImpl: async (_url, init) => {
            const body = new URLSearchParams(String(init?.body));
            sentParams.push(body.get("template")!);
            return new Response(
              JSON.stringify({
                status: "submitted",
                messageId: `m-${crypto.randomUUID()}`,
              }),
              { status: 202 },
            );
          },
        },
      );
      expect(result).toEqual({ sent: 1, failed: 0, skipped: 2 });
      expect(JSON.parse(sentParams[0]!)).toEqual({
        id: "tpl-1",
        params: ["Ready", "Ready One"],
      });
      const logged = await prisma.whatsAppMessage.findFirstOrThrow({
        where: { campaignId: campaign.id },
      });
      expect(logged).toMatchObject({
        purpose: "CAMPAIGN",
        status: "SENT",
        templateName,
        customerId: customerIds[0],
      });

      const base = {
        selection,
        templateName,
        category: "MARKETING",
        fill,
        context,
      };
      const again = await planCampaign({ ...base, allowRepeat: false });
      expect(again).toMatchObject({ alreadyGot: 1, keys: [] });
      const repeat = await planCampaign({ ...base, allowRepeat: true });
      expect(repeat).toMatchObject({ repeats: 1, keys: [phones[0]] });
    });

    it("sends marketing to customers only when they agreed", async () => {
      const make = async (consent: boolean) => {
        const phone = `+9196${String(Math.floor(Math.random() * 1e8)).padStart(8, "0")}`;
        phones.push(phone);
        const customer = await prisma.customer.create({
          data: { phone, name: consent ? "Agreed Buyer" : "Quiet Buyer" },
        });
        customerIds.push(customer.id);
        if (consent) await recordWhatsAppMarketingConsent(customer.id);
        return phone;
      };
      const yes = await make(true);
      const no = await make(false);
      const plan = await planCampaign({
        selection: { mode: "picked", keys: [yes, no] },
        templateName,
        category: "MARKETING",
        fill: [{ kind: "firstName" }],
        context,
        allowRepeat: true,
      });
      expect(plan).toMatchObject({ matched: 2, noPermission: 1, keys: [yes] });
      // Agreeing twice keeps one record.
      const id = customerIds[customerIds.length - 2]!;
      expect(await recordWhatsAppMarketingConsent(id)).toBe(false);
    });
    it("counts admin WhatsApps by status and lists failure reasons", async () => {
      const since = new Date(Date.now() - 1000);
      const before = await getCampaignWhatsAppStats({ since });
      await prisma.whatsAppMessage.createMany({
        data: [
          { purpose: "CAMPAIGN", phone: phones[0]!, status: "READ" },
          { purpose: "CAMPAIGN", phone: phones[0]!, status: "DELIVERED" },
          {
            purpose: "CAMPAIGN",
            phone: phones[0]!,
            status: "FAILED",
            failureReason: `Test failure ${tag}`,
          },
        ],
      });
      const after = await getCampaignWhatsAppStats({ since });
      expect(after.all.total - before.all.total).toBe(3);
      expect(after.all.READ - before.all.READ).toBe(1);
      expect(after.all.FAILED - before.all.FAILED).toBe(1);
      expect(after.all.DELIVERED - before.all.DELIVERED).toBe(1);
      expect(after.topFailures.map((f) => f.message)).toContain(
        `Test failure ${tag}`,
      );
    });

    it("retries when Gupshup says too many at once", async () => {
      let calls = 0;
      const fetchImpl = (async () => {
        calls++;
        return calls === 1
          ? new Response(JSON.stringify({ message: "Rate limit hit" }), {
              status: 429,
            })
          : Response.json({ status: "submitted", messageId: `ok-${tag}` });
      }) as typeof fetch;
      const result = await deliverTemplate(
        {
          purpose: "CAMPAIGN",
          phone: phones[0]!,
          templateId: "tpl-1",
          templateName,
          params: ["Ready"],
        },
        config,
        fetchImpl,
        [0, 0],
      );
      expect(result).toEqual({ status: "sent", messageId: `ok-${tag}` });
      expect(calls).toBe(2);
    });

    it("counts Meta's holds apart from failures and keeps the code", async () => {
      const since = new Date(Date.now() - 1000);
      const before = await getCampaignWhatsAppStats({ since });
      const held = await prisma.whatsAppMessage.create({
        data: {
          purpose: "CAMPAIGN",
          phone: phones[0]!,
          status: "SENT",
          providerMessageId: `held-${tag}`,
        },
      });
      await applyGupshupStatus({
        kind: "status",
        ids: [`held-${tag}`],
        status: "FAILED",
        failureReason:
          "131049: This message was not delivered to maintain healthy ecosystem engagement., (#131049)",
        at: new Date(),
      });
      const row = await prisma.whatsAppMessage.findUniqueOrThrow({
        where: { id: held.id },
      });
      expect(row.failureCode).toBe("131049");
      const after = await getCampaignWhatsAppStats({ since });
      expect(after.all.held - before.all.held).toBe(1);
      expect(after.all.FAILED - before.all.FAILED).toBe(0);
      expect(after.topFailures.map((f) => f.code)).not.toContain("131049");
    });

    it("leaves out numbers that aren't on WhatsApp until one gets through", async () => {
      const phone = phones[1]!;
      await prisma.whatsAppMessage.create({
        data: {
          purpose: "CAMPAIGN",
          phone,
          status: "FAILED",
          failureCode: "131026",
          failureReason: "131026: Message undeliverable",
        },
      });
      expect(await undeliverablePhones([phone])).toEqual(new Set([phone]));
      const plan = await planCampaign({
        selection: { mode: "picked", keys: [phone] },
        templateName,
        category: "MARKETING",
        fill: [],
        context,
        allowRepeat: true,
      });
      expect(plan).toMatchObject({ undeliverable: 1, keys: [] });
      await prisma.whatsAppMessage.create({
        data: { purpose: "CAMPAIGN", phone, status: "DELIVERED" },
      });
      expect(await undeliverablePhones([phone])).toEqual(new Set());
    });
  },
);
