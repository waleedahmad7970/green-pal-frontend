import apiClient from "@/lib/apiClient";
import { hasInstallation, type CartItem } from "@/lib/site/useCartStore";

// Only ids, quantities and the "add installation" choice are sent. All prices are decided by the server.
/** What the server needs for each cart line: ids, quantities and the installation choice. Prices are decided by the server. */
export const toPayload = (items: CartItem[]) =>
  items.map((i) => ({
    productId: i.productId,
    quantity: i.quantity,
    withInstallation: hasInstallation(i),
    color: i.color || "",
  }));

export async function startCartCheckout(items: CartItem[]): Promise<string> {
  const data: any = await apiClient.post("/payments/cart-checkout", {
    items: toPayload(items),
  });
  const url = data?.url || data?.data?.url;
  if (!url) throw new Error("No checkout link returned");
  return url;
}

// Same as above, but the payment form is shown inside our own /checkout page (embedded Stripe)
export interface CheckoutAmounts {
  shippingFee: number; // delivery fee the backend charges for this order
  gst: number | null; // GST on products, installation and delivery (null = the backend sent none)
  gstLabel: string; // e.g. "GST (5%)"
  total: number; // what Stripe charges, GST and delivery included
}

// onAmounts receives the delivery fee, GST and total the backend decided, for the order summary
export async function createEmbeddedCheckout(
  items: CartItem[],
  onAmounts?: (amounts: CheckoutAmounts) => void,
): Promise<string> {
  const data: any = await apiClient.post("/payments/cart-checkout", {
    items: toPayload(items),
    embedded: true,
  });
  const body = data?.clientSecret ? data : data?.data;
  const secret = body?.clientSecret;
  if (!secret) throw new Error("No payment session returned");
  if (onAmounts && typeof body?.shippingFee === "number" && typeof body?.total === "number") {
    onAmounts({
      shippingFee: body.shippingFee,
      gst: typeof body.gst === "number" ? body.gst : null,
      gstLabel: body.gstLabel || "GST",
      total: body.total,
    });
  }
  return secret;
}
