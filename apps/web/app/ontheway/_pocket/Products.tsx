// Small line drawings of the range, one for each moment on the dial. Drawn in a
// 24 x 24 box with the current text colour, so they work on any background.

export type ProductKey = "wipes" | "mist" | "sunscreen" | "handCream" | "deo";

export const PRODUCTS: Record<ProductKey, string> = {
  wipes: "Face wipes",
  mist: "Face mist",
  sunscreen: "Sunscreen stick",
  handCream: "Hand cream",
  deo: "Deodorant",
};

const PATHS: Record<ProductKey, string> = {
  // A soft sachet with a tear notch, and a wipe peeking out.
  wipes:
    "M4 8.5q8-3 16 0V19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2ZM8 8V5.5q4-2 8 0V8M7.5 14.5q2.25-1.5 4.5 0t4.5 0",
  // A spray bottle and its mist.
  mist: "M8 10h7a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1ZM9.5 10V7h4v3M11.5 7V4.5h3M18 4.5h.01M20 3h.01M20 6h.01",
  // A slim stick with a little sun beside it.
  sunscreen:
    "M5 10h6v10a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1ZM5 14h6M6 10V6.5a2 2 0 0 1 4 0V10M18 9.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM18 2v1M18 12v1M21.5 7.5h-1M15.5 7.5h-1M20.5 5l-.7.7M16.2 9.8l-.7.7M20.5 10l-.7-.7M16.2 5.2l-.7-.7",
  // A squeeze tube.
  handCream:
    "M7 3h10l-1 11a4 4 0 0 1-4 4 4 4 0 0 1-4-4ZM10 18h4v3h-4ZM7 6.5h10",
  // A tall roll-on.
  deo: "M8 10a4 4 0 0 1 8 0v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1ZM12 3.5a3 3 0 0 1 3 3H9a3 3 0 0 1 3-3ZM8 13h8",
};

export function ProductIcon({
  name,
  size = 24,
  ...rest
}: { name: ProductKey; size?: number } & React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...rest}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
