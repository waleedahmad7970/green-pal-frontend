"use client";

import { useCartSync } from "@/lib/site/cartSync";

// Renders nothing; keeps a logged-in customer's cart saved on the server.
export default function CartSync() {
  useCartSync();
  return null;
}
