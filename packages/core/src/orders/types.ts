import type { OrderStatus } from "@palmpocket/database";

export interface UpdateOrderStatusInput {
  orderId: string;
  toStatus: OrderStatus;
  note?: string | null;
}
