"use client";

import { useProductVariant } from "./ProductVariantContext";

/** One variant's price block, formatted on the server. */
export interface PriceBlock {
  selling: string;
  /** Struck-through MRP; null when nothing is off. */
  mrp: string | null;
  percentOff: number;
}

// Client feedback 2026-12-09: today's price large, the MRP struck through
// with the % off.
export function VariantPrice({
  blocks,
}: {
  blocks?: Record<string, PriceBlock>;
}) {
  const { selectedVariant, formattedPrices } = useProductVariant();
  const block = blocks?.[selectedVariant.id];
  if (!block) {
    return (
      <p className="font-display text-[1.25rem] font-medium text-brand-blue">
        {formattedPrices[selectedVariant.id]}
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p className="font-display text-[1.75rem] font-bold leading-none text-brand-blue">
          {block.selling}
        </p>
        {block.mrp ? (
          <>
            <p className="font-display text-[length:max(1rem,13px)] text-brand-blue/60 line-through">
              MRP {block.mrp}
            </p>
            <span className="rounded-full bg-brand-green px-2.5 py-1 font-grotesk text-[length:max(0.75rem,11px)] font-semibold uppercase leading-none text-brand-blue">
              {block.percentOff}% off
            </span>
          </>
        ) : null}
      </div>
      <p className="font-grotesk text-[length:max(0.6875rem,10px)] text-brand-blue/60">
        Inclusive of all taxes
      </p>
    </div>
  );
}
