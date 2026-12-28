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
export type CardType = "credit" | "debit";
type CardTotals = { processingFee: number; gst: number; total: number };
export interface CheckoutAmounts {
  cardType: CardType; // credit card: + 2% card processing fee; debit card: no fee
  byCard: { credit: CardTotals; debit: CardTotals } | null; // both totals, for the choice
  shippingFee: number; // delivery fee the backend charges for this order
  processingFee: number | null; // 2% card processing fee (null = the backend sent none)
  processingFeeLabel: string; // e.g. "Card processing fee (2%)"
  gst: number | null; // GST on products, installation, delivery and the card fee (null = the backend sent none)
  gstLabel: string; // e.g. "GST (5%)"
  total: number; // what Stripe charges: delivery, card fee and GST included
}

// onAmounts receives the delivery fee, card fee, GST and total the backend decided, for the order summary
export async function createEmbeddedCheckout(
  items: CartItem[],
  onAmounts?: (amounts: CheckoutAmounts) => void,
  cardType: CardType = "credit",
): Promise<string> {
  const data: any = await apiClient.post("/payments/cart-checkout", {
    items: toPayload(items),
    embedded: true,
    cardType,
  });
  const body = data?.clientSecret ? data : data?.data;
  const secret = body?.clientSecret;
  if (!secret) throw new Error("No payment session returned");
  if (onAmounts && typeof body?.shippingFee === "number" && typeof body?.total === "number") {
    onAmounts({
      cardType: body.cardType === "debit" ? "debit" : "credit",
      byCard: body.byCard || null,
      shippingFee: body.shippingFee,
      processingFee: typeof body.processingFee === "number" ? body.processingFee : null,
      processingFeeLabel: body.processingFeeLabel || "Card processing fee",
      gst: typeof body.gst === "number" ? body.gst : null,
      gstLabel: body.gstLabel || "GST",
      total: body.total,
    });
  }
  return secret;
}
