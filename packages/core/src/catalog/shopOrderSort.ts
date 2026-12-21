// Browser-safe parts of the shop order (no database), shared with admin
// through "@palmpocket/core/shop-order".

/** The pill's text until staff change it (Products > Order on the shop). */
export const DEFAULT_PICK_LABEL = "Palm & Pocket loves";

/** Product ids sorted by their lowest price, cheapest first (ties keep order). */
export function orderByLowestPrice(
  products: ReadonlyArray<{ id: string; lowestPrice: number }>,
): string[] {
  return [...products]
    .map((p, index) => ({ ...p, index }))
    .sort((a, b) => a.lowestPrice - b.lowestPrice || a.index - b.index)
    .map((p) => p.id);
}
