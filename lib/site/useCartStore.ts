"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

/** Installation service a product offers (set by the admin on the product) */
export interface InstallationOffer {
  price: number;
  priceType: "per_unit" | "per_order"; // per_unit = price x quantity, per_order = one fixed price
  required: boolean; // true = always added, cannot be skipped
  description: string;
}

export interface CartItem {
  productId: string;
  model: string;
  name: string;
  image: string;
  price: number; // for display only; the server re-reads the real price at checkout
  quantity: number;
  installation?: InstallationOffer | null; // what the product offers; display only, like price
  withInstallation?: boolean; // the customer chose to add it
}

export const MAX_QTY = 100;

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  setInstallation: (productId: string, on: boolean) => void;
  removeItem: (productId: string) => void;
  clear: () => void;
  replaceAll: (items: CartItem[]) => void;
}

const clampQty = (q: number) => Math.max(1, Math.min(MAX_QTY, Math.floor(q) || 1));

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.productId === item.productId);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === item.productId
                  ? {
                      ...i,
                      ...item,
                      withInstallation: !!(i.withInstallation || item.withInstallation),
                      quantity: clampQty(i.quantity + quantity),
                    }
                  : i,
              ),
            };
          }
          return { items: [...state.items, { ...item, quantity: clampQty(quantity) }] };
        }),
      setQuantity: (productId, quantity) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId ? { ...i, quantity: clampQty(quantity) } : i,
          ),
        })),
      setInstallation: (productId, on) =>
        set((state) => ({
          items: state.items.map((i) => (i.productId === productId ? { ...i, withInstallation: on } : i)),
        })),
      removeItem: (productId) =>
        set((state) => ({ items: state.items.filter((i) => i.productId !== productId) })),
      clear: () => set({ items: [] }),
      replaceAll: (items) => set({ items }),
    }),
    { name: "greenpal-cart" },
  ),
);

export const cartCount = (items: CartItem[]) => items.reduce((s, i) => s + i.quantity, 0);
/** True when installation is part of this cart line (chosen, or forced by the product) */
export const hasInstallation = (i: CartItem) => !!i.installation && (i.installation.required || !!i.withInstallation);
/** What installation adds to this cart line */
export const installationCost = (i: CartItem) =>
  hasInstallation(i) ? i.installation!.price * (i.installation!.priceType === "per_order" ? 1 : i.quantity) : 0;
export const installationTotal = (items: CartItem[]) => items.reduce((s, i) => s + installationCost(i), 0);
export const cartTotal = (items: CartItem[]) =>
  items.reduce((s, i) => s + i.price * i.quantity + installationCost(i), 0);
