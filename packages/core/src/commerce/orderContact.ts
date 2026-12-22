import { prisma } from "@palmpocket/database";

/**
 * The best email for an order's customer: the one on the order, else the
 * account's. Orders
 * placed before checkout asked for an email (2026-12-10) can have none on
 * the order itself. Null when there's none anywhere.
 */
export async function orderEmailAddress(orderId: string): Promise<{
  email: string | null;
  name: string | null;
} | null> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      contactEmail: true,
      customer: { select: { email: true, name: true } },
    },
  });
  if (!order) return null;
  const name = order.customer?.name ?? null;
  return { email: order.contactEmail ?? order.customer?.email ?? null, name };
}
