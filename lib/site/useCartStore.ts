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
  color?: string; // colour the customer chose ("" = none chosen / product has no colours)
  colors?: string[]; // colours the product offers; display only
}

export const MAX_QTY = 100;

/** One cart line per product and colour */
export const lineKey = (i: Pick<CartItem, "productId" | "color">) =>
  `${i.productId}|${(i.color || "").trim().toLowerCase()}`;

/** True when the line still needs a colour before checkout */
export const needsColor = (i: CartItem) => (i.colors?.length || 0) > 1 && !i.color;

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  setQuantity: (key: string, quantity: number) => void;
  setInstallation: (key: string, on: boolean) => void;
  /** Change the colour of a line; joins another line that already has that colour */
  setColor: (key: string, color: string) => void;
  removeItem: (key: string) => void;
  clear: () => void;
  replaceAll: (items: CartItem[]) => void;
}

const clampQty = (q: number) => Math.max(1, Math.min(MAX_QTY, Math.floor(q) || 1));

// Put `item` into `items`, adding to the line with the same product and colour when there is one
const mergeLine = (items: CartItem[], item: CartItem): CartItem[] => {
  const key = lineKey(item);
  if (!items.some((i) => lineKey(i) === key)) return [...items, { ...item, quantity: clampQty(item.quantity) }];
  return items.map((i) =>
    lineKey(i) === key
      ? {
          ...i,
          ...item,
          withInstallation: !!(i.withInstallation || item.withInstallation),
          quantity: clampQty(i.quantity + item.quantity),
        }
      : i,
  );
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item, quantity = 1) => set((state) => ({ items: mergeLine(state.items, { ...item, quantity }) })),
      setQuantity: (key, quantity) =>
        set((state) => ({
          items: state.items.map((i) => (lineKey(i) === key ? { ...i, quantity: clampQty(quantity) } : i)),
        })),
      setInstallation: (key, on) =>
        set((state) => ({
          items: state.items.map((i) => (lineKey(i) === key ? { ...i, withInstallation: on } : i)),
        })),
      setColor: (key, color) =>
        set((state) => {
          const line = state.items.find((i) => lineKey(i) === key);
          if (!line) return state;
          return { items: mergeLine(state.items.filter((i) => i !== line), { ...line, color }) };
        }),
      removeItem: (key) => set((state) => ({ items: state.items.filter((i) => lineKey(i) !== key) })),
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
