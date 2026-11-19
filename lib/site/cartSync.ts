"use client";

import { useEffect } from "react";
import axios from "axios";
import { useAdminAuth } from "@/lib/admin/auth";
import { CartItem, useCartStore } from "@/lib/site/useCartStore";

// Plain client on purpose: the shared apiClient shows a toast for every PUT.
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" },
});

const MERGED_KEY = "greenpal-cart-merged-for"; // which login the guest cart was already merged into

// While true, changes to the local cart are NOT pushed to the server
// (used when the change came from the server, or when logging out).
let suspended = false;
const withoutPush = (fn: () => void) => {
  suspended = true;
  try {
    fn();
  } finally {
    suspended = false;
  }
};

/** Empties the browser cart without touching the saved server cart (used on logout). */
export function clearCartLocalOnly() {
  withoutPush(() => useCartStore.getState().clear());
  try {
    localStorage.removeItem(MERGED_KEY);
  } catch {
    /* ignore */
  }
}

/**
 * After a paid cart checkout: empties the browser cart and, for a logged-in customer, the saved
 * server cart too. The payment webhook also empties the server cart, but it can arrive a few
 * seconds late; without this the old items could be loaded back from the server meanwhile.
 */
export function clearCartAfterPayment() {
  withoutPush(() => useCartStore.getState().clear());
  void pushCart([]);
}

const authHeader = () => {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  return token ? { Authorization: `Bearer ${token}` } : undefined;
};

const unwrap = (res: any): CartItem[] => {
  const data = res?.data?.data ?? res?.data;
  return Array.isArray(data) ? data : [];
};

async function fetchServerCart(): Promise<CartItem[] | null> {
  const headers = authHeader();
  if (!headers) return null;
  try {
    return unwrap(await api.get("/cart", { headers }));
  } catch {
    return null; // offline or server error: keep the local cart as it is
  }
}

async function pushCart(items: CartItem[]) {
  const headers = authHeader();
  if (!headers) return;
  try {
    await api.put(
      "/cart",
      { items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })) },
      { headers },
    );
  } catch {
    /* the next change will try again */
  }
}

// First sync after a login: combine what the guest added with what was saved (higher quantity wins)
const mergeCarts = (server: CartItem[], local: CartItem[]): CartItem[] => {
  const map = new Map(server.map((i) => [i.productId, i]));
  for (const l of local) {
    const s = map.get(l.productId);
    map.set(l.productId, s ? { ...s, quantity: Math.max(s.quantity, l.quantity) } : l);
  }
  return [...map.values()];
};

const sameItems = (a: CartItem[], b: CartItem[]) =>
  a.length === b.length &&
  a.every((x, i) => x.productId === b[i].productId && x.quantity === b[i].quantity && x.price === b[i].price);

/**
 * Keeps the cart of a logged-in customer saved on the server, so it follows them to any device.
 * Guests keep using the browser cart only.
 */
export function useCartSync() {
  const isAuthed = useAdminAuth((s) => s.isAuthed);
  const token = useAdminAuth((s) => s.token);

  useEffect(() => {
    if (!isAuthed || !token) return;

    let cancelled = false;
    let ready = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let pending = false;

    const applyRemote = (items: CartItem[]) => {
      if (sameItems(items, useCartStore.getState().items)) return;
      withoutPush(() => useCartStore.getState().replaceAll(items));
    };

    const load = async (first: boolean) => {
      const server = await fetchServerCart();
      if (cancelled || server === null) return;

      let alreadyMerged = false;
      try {
        alreadyMerged = localStorage.getItem(MERGED_KEY) === token;
      } catch {
        /* ignore */
      }

      if (first && !alreadyMerged) {
        const merged = mergeCarts(server, useCartStore.getState().items);
        applyRemote(merged);
        try {
          localStorage.setItem(MERGED_KEY, token);
        } catch {
          /* ignore */
        }
        if (!sameItems(merged, server)) await pushCart(merged);
      } else if (!pending) {
        applyRemote(server); // the saved cart is the truth on later visits
      }
      ready = true;
    };

    load(true);

    // Save every change (a moment after the last one)
    const unsubscribe = useCartStore.subscribe((state, prev) => {
      if (suspended || !ready || state.items === prev.items) return;
      pending = true;
      clearTimeout(timer);
      timer = setTimeout(async () => {
        await pushCart(useCartStore.getState().items);
        pending = false;
      }, 500);
    });

    // Pick up changes made on another device when this tab comes back into view
    const onVisible = () => {
      if (document.visibilityState === "visible" && ready) load(false);
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      unsubscribe();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [isAuthed, token]);
}
