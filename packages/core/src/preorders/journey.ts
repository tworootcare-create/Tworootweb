import { prisma } from "@palmpocket/database";
import { toMinorUnits } from "../catalog/helpers";
import { getStoreSettings } from "../commerce/storeSettings";
import { variantLabelOf } from "../commerce/variantLabel";
import { priceCart } from "../pricing/engine";

/**
 * The "Pre-order journey" table in admin: what each tier gives and what a
 * customer pays for one product. Uses the same pricing engine as checkout,
 * with the form's unsaved tiers, so staff see the effect of an edit before
 * saving.
 */

export interface JourneyTierInput {
  label: string;
  percent: number;
}

export interface JourneyPrice {
  /** Paise, for one item. */
  total: number;
  /** Paise, included in total (free above the store's threshold). */
  shippingFee: number;
}

export interface JourneyPreview {
  productName: string;
  /** Normal price of one item, paise. */
  price: number;
  tiers: { label: string; price: JourneyPrice }[];
}

export async function previewPreorderJourney(input: {
  variantId: string;
  tiers: JourneyTierInput[];
}): Promise<JourneyPreview | null> {
  const variant = await prisma.productVariant.findUnique({
    where: { id: input.variantId },
    include: { product: true },
  });
  if (!variant) return null;
  const settings = await getStoreSettings();
  const price = toMinorUnits(variant.price);

  function priceFor(tier: JourneyTierInput): JourneyPrice {
    const pricing = priceCart({
      lines: [
        {
          key: variant!.id,
          productId: variant!.productId,
          categoryId: variant!.product.categoryId,
          unitPrice: price,
          compareAtPrice: null,
          quantity: 1,
        },
      ],
      orderKind: "PREORDER",
      preorder: { percent: tier.percent, label: tier.label },
      coupons: [],
      paymentMethod: "RAZORPAY",
      shipping: {
        freeThreshold: settings.freeShippingThreshold,
        fee: settings.deliveryFee,
      },
      codFee: 0,
    });
    return { total: pricing.total, shippingFee: pricing.shippingFee };
  }

  const label = variantLabelOf(variant.attributes);
  return {
    productName: label
      ? `${variant.product.name} (${label})`
      : variant.product.name,
    price,
    tiers: input.tiers.map((tier) => ({
      label: tier.label,
      price: priceFor(tier),
    })),
  };
}
