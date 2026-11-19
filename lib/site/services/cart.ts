import apiClient from "@/lib/apiClient";
import type { CartItem } from "@/lib/site/useCartStore";

// Sends only product ids and quantities. Prices are decided by the server.
export async function startCartCheckout(items: CartItem[]): Promise<string> {
  const data: any = await apiClient.post("/payments/cart-checkout", {
    items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
  });
  const url = data?.url || data?.data?.url;
  if (!url) throw new Error("No checkout link returned");
  return url;
}

// Same as above, but the payment form is shown inside our own /checkout page (embedded Stripe)
export async function createEmbeddedCheckout(items: CartItem[]): Promise<string> {
  const data: any = await apiClient.post("/payments/cart-checkout", {
    items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
    embedded: true,
  });
  const secret = data?.clientSecret || data?.data?.clientSecret;
  if (!secret) throw new Error("No payment session returned");
  return secret;
}
