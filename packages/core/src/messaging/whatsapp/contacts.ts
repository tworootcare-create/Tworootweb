import { prisma } from "@palmpocket/database";
import { REAL_ORDER_WHERE, formatInr } from "../../commerce/orderBoard";

/** An order's status as it reads in a message: "Your order is ...". */
const ORDER_STATUS_WORDS: Record<string, string> = {
  RESERVED: "reserved",
  CONFIRMED: "confirmed",
  PACKED: "packed",
  SHIPPED: "shipped",
  OUT_FOR_DELIVERY: "out for delivery",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
  RETURN_REQUESTED: "being returned",
  RETURNED: "returned",
  REFUNDED: "refunded",
};
import type {
  ContactFilter,
  ContactRow,
  ContactSelection,
} from "./campaignFill";

/**
 * Everyone a WhatsApp send from admin can go to (owner, 2026-12-11):
 * customers with a phone number, one row per number. The list is read whole
 * (hundreds to low thousands); if it grows past that, move the filtering
 * into the database.
 */
export interface WhatsAppContact {
  /** Phone number, E.164. */
  key: string;
  name: string;
  customer: {
    id: string;
    joinedAt: Date;
    orders: number;
    /** Paid pre-orders (any time). */
    preorders: number;
    marketingConsent: boolean;
    /** Their latest paid order, for order values in a send by hand. */
    latestOrder: ContactOrder | null;
  } | null;
}

export interface ContactOrder {
  number: string;
  status: string;
  /** Rupees, as on the order. */
  total: string;
  items: string;
}

export async function loadContacts(
  phones?: string[],
): Promise<WhatsAppContact[]> {
  const onlyPhones = phones ? { phone: { in: phones } } : {};
  const customers = await prisma.customer.findMany({
    where: {
      deletedAt: null,
      ...(phones ? onlyPhones : { phone: { not: null } }),
    },
    select: { id: true, name: true, phone: true, createdAt: true },
  });
  const customerIds = customers.map((c) => c.id);
  const [orders, consents, latest] = customerIds.length
    ? await Promise.all([
        prisma.order.groupBy({
          by: ["customerId", "kind"],
          where: { ...REAL_ORDER_WHERE, customerId: { in: customerIds } },
          _count: { _all: true },
        }),
        prisma.consentLog.findMany({
          where: { consentType: "MARKETING", customerId: { in: customerIds } },
          distinct: ["customerId"],
          select: { customerId: true },
        }),
        prisma.order.findMany({
          where: { ...REAL_ORDER_WHERE, customerId: { in: customerIds } },
          orderBy: [{ placedAt: "desc" }, { id: "desc" }],
          distinct: ["customerId"],
          select: {
            customerId: true,
            orderNumber: true,
            status: true,
            total: true,
            items: {
              select: { productName: true, quantity: true, isFree: true },
            },
          },
        }),
      ])
    : [[], [], []];
  const orderCount = new Map<string, number>();
  const preorderCount = new Map<string, number>();
  for (const o of orders) {
    orderCount.set(
      o.customerId,
      (orderCount.get(o.customerId) ?? 0) + o._count._all,
    );
    if (o.kind === "PREORDER") preorderCount.set(o.customerId, o._count._all);
  }
  const latestOrder = new Map(
    latest.map((o) => [
      o.customerId,
      {
        number: o.orderNumber,
        status: ORDER_STATUS_WORDS[o.status] ?? o.status.toLowerCase(),
        total: formatInr(o.total),
        items: o.items
          .filter((item) => !item.isFree)
          .map((item) => `${item.productName} x ${item.quantity}`)
          .join(", "),
      } satisfies ContactOrder,
    ]),
  );
  const agreed = new Set(consents.map((c) => c.customerId));

  const byPhone = new Map<string, WhatsAppContact>();
  for (const row of customers) {
    if (!row.phone) continue;
    const part = {
      id: row.id,
      joinedAt: row.createdAt,
      orders: orderCount.get(row.id) ?? 0,
      preorders: preorderCount.get(row.id) ?? 0,
      marketingConsent: agreed.has(row.id),
      latestOrder: latestOrder.get(row.id) ?? null,
    };
    const existing = byPhone.get(row.phone);
    if (existing) {
      existing.customer = part;
      if (!existing.name) existing.name = row.name?.trim() ?? "";
    } else {
      byPhone.set(row.phone, {
        key: row.phone,
        name: row.name?.trim() ?? "",
        customer: part,
      });
    }
  }
  return [...byPhone.values()];
}

/** When they first showed up: when their account was made. */
export function contactJoinedAt(contact: WhatsAppContact): Date {
  return contact.customer?.joinedAt ?? new Date(0);
}

function istDayStart(day: string | undefined): Date | null {
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const date = new Date(`${day}T00:00:00+05:30`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function digits(text: string): string {
  return text.replace(/\D/g, "");
}

/** The filter staff set on the people list. Pure, so it's easy to test. */
export function contactMatches(
  contact: WhatsAppContact,
  filter: ContactFilter,
): boolean {
  const orders = contact.customer?.orders ?? 0;
  switch (filter.group) {
    case "bought":
      if (orders === 0) return false;
      break;
    case "notBought":
      if (!contact.customer || orders > 0) return false;
      break;
    case "preorder":
      if (!contact.customer?.preorders) return false;
      break;
    default:
      break;
  }
  const joined = contactJoinedAt(contact).getTime();
  const from = istDayStart(filter.from);
  const toStart = istDayStart(filter.to);
  if (from && joined < from.getTime()) return false;
  if (toStart && joined >= toStart.getTime() + 86_400_000) return false;
  const q = filter.q?.trim().toLowerCase();
  if (q) {
    const qDigits = digits(q);
    const nameHit = contact.name.toLowerCase().includes(q);
    const phoneHit =
      qDigits.length >= 3 && digits(contact.key).includes(qDigits);
    if (!nameHit && !phoneHit) return false;
  }
  return true;
}

/** Newest first, then by number so pages never shuffle. */
function sortContacts(list: WhatsAppContact[]): WhatsAppContact[] {
  return list.sort(
    (a, b) =>
      contactJoinedAt(b).getTime() - contactJoinedAt(a).getTime() ||
      a.key.localeCompare(b.key),
  );
}

export function toContactRow(contact: WhatsAppContact): ContactRow {
  return {
    key: contact.key,
    name: contact.name,
    phone: contact.key,
    orders: contact.customer?.orders ?? 0,
    latestOrder: contact.customer?.latestOrder?.number ?? null,
    marketingOk: marketingAllowed(contact),
    joinedAt: contactJoinedAt(contact).toISOString(),
  };
}

/** One page of the people list, plus how many match in total. */
export async function listContacts(input: {
  filter: ContactFilter;
  page: number;
  pageSize: number;
}): Promise<{ rows: ContactRow[]; total: number }> {
  const all = sortContacts(
    (await loadContacts()).filter((c) => contactMatches(c, input.filter)),
  );
  const start = (Math.max(1, input.page) - 1) * input.pageSize;
  return {
    rows: all.slice(start, start + input.pageSize).map(toContactRow),
    total: all.length,
  };
}

/** The people a selection stands for, newest first. */
export async function resolveSelection(
  selection: ContactSelection,
): Promise<WhatsAppContact[]> {
  if (selection.mode === "picked") {
    const keys = [...new Set(selection.keys)];
    return sortContacts(keys.length ? await loadContacts(keys) : []);
  }
  const except = new Set(selection.except ?? []);
  return sortContacts(
    (await loadContacts()).filter(
      (c) => !except.has(c.key) && contactMatches(c, selection.filter),
    ),
  );
}

/**
 * Marketing (offers, announcements): customers who ticked "WhatsApp offers"
 * at checkout. Meta and the DPDP Act both expect that agreement.
 */
export function marketingAllowed(contact: WhatsAppContact): boolean {
  return Boolean(contact.customer?.marketingConsent);
}

/** Utility (about their order): anyone who bought. */
export function utilityAllowed(contact: WhatsAppContact): boolean {
  return (contact.customer?.orders ?? 0) > 0;
}

export function sendAllowed(
  contact: WhatsAppContact,
  category: string,
): boolean {
  return category === "MARKETING"
    ? marketingAllowed(contact)
    : utilityAllowed(contact);
}
