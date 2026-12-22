import { prisma } from "@palmpocket/database";

/** A signed-in customer, with only the contacts they proved they own. */
export interface CustomerIdentity {
  id: string;
  name: string | null;
  /** Verified email, lowercased, or null. */
  email: string | null;
  /** Verified phone in +91 form, or null. */
  phone: string | null;
}

export async function getCustomerIdentity(
  customerId: string,
): Promise<CustomerIdentity | null> {
  const customer = await prisma.customer.findFirst({
    where: { id: customerId, deletedAt: null, status: "ACTIVE" },
    select: {
      id: true,
      name: true,
      email: true,
      emailVerifiedAt: true,
      phone: true,
      phoneVerifiedAt: true,
    },
  });
  if (!customer) return null;
  return {
    id: customer.id,
    name: customer.name,
    email:
      customer.emailVerifiedAt && customer.email
        ? customer.email.toLowerCase()
        : null,
    phone: customer.phoneVerifiedAt && customer.phone ? customer.phone : null,
  };
}

export async function countPlacedOrders(
  identity: Pick<CustomerIdentity, "id" | "email" | "phone">,
): Promise<number> {
  const or: object[] = [{ customerId: identity.id }];
  if (identity.email) or.push({ contactEmail: identity.email });
  if (identity.phone) or.push({ contactPhone: identity.phone });
  return prisma.order.count({
    where: {
      OR: or,
      status: { notIn: ["PENDING", "CANCELLED"] },
      deletedAt: null,
    },
  });
}
