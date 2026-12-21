import { Suspense } from "react";
import { CartProvider } from "../_components/commerce/CartProvider";
import { CartDrawer } from "../_components/commerce/CartDrawer";
import { EntryPopup } from "../_components/commerce/EntryPopup";
import { DragScroll } from "../_components/DragScroll";
import { NavigationLoader } from "../_components/NavigationLoader";
import { PreorderPopupSlot } from "../_components/preorder/PreorderPopupSlot";
import { PreviewBar } from "../_components/PreviewBar";

// Everything the shop needs on every page (bag, pop-ups, page loader). Kept
// out of the root layout so the coming soon page, where the ads land, doesn't
// download any of it.
export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <CartProvider>
        {/* Empty for the moment one page hands over to another: fill the
            screen then, so it never flashes white. */}
        <div className="empty:min-h-dvh empty:bg-brand-purple">{children}</div>
        <CartDrawer />
        <EntryPopup />
        <Suspense fallback={null}>
          <PreorderPopupSlot />
        </Suspense>
      </CartProvider>
      <DragScroll />
      {/* Staff previewing unpublished Site text only. */}
      <Suspense fallback={null}>
        <PreviewBar />
      </Suspense>
      <Suspense fallback={null}>
        <NavigationLoader />
      </Suspense>
    </>
  );
}
