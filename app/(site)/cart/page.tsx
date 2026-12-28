"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Truck } from "lucide-react";
import { useAdminAuth } from "@/lib/admin/auth";
import {
  cartCount,
  cartTotal,
  hasInstallation,
  installationCost,
  installationTotal,
  lineKey,
  MAX_QTY,
  needsColor,
  useCartStore,
} from "@/lib/site/useCartStore";

const money = (n: number) =>
  `$${n.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// Lets the customer clear the box and type a new number; the value is applied on blur / Enter
function QtyInput({
  label,
  value,
  onCommit,
}: {
  label: string;
  value: number;
  onCommit: (n: number) => void;
}) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);

  const commit = () => {
    const n = parseInt(text, 10);
    if (!Number.isFinite(n)) {
      setText(String(value));
      return;
    }
    const clamped = Math.max(1, Math.min(MAX_QTY, n));
    setText(String(clamped));
    if (clamped !== value) onCommit(clamped);
  };

  return (
    <input
      aria-label={label}
      inputMode="numeric"
      value={text}
      onChange={(e) => setText(e.target.value.replace(/\D/g, "").slice(0, 3))}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
      }}
      className="w-12 text-center bg-transparent font-body text-sm outline-none"
    />
  );
}

export default function CartPage() {
  const router = useRouter();
  const { isAuthed } = useAdminAuth();
  const { items, setQuantity, setInstallation, setColor, removeItem, clear } = useCartStore();
  const [mounted, setMounted] = useState(false);
  const [paying, setPaying] = useState(false);

  // The cart lives in the browser, so render it only after mount (avoids a hydration mismatch)
  useEffect(() => setMounted(true), []);

  const handleCheckout = async () => {
    if (items.length === 0 || paying) return;

    const noColor = items.find(needsColor);
    if (noColor) {
      toast.error(`Please choose a colour for ${noColor.model}`);
      return;
    }

    // Not logged in: go to login, then come straight back to the cart
    if (!isAuthed) {
      toast("Please sign in to continue to payment");
      router.push(`/login?redirect=${encodeURIComponent("/cart")}`);
      return;
    }

    // Next step is our own checkout page, where the Stripe payment form loads
    setPaying(true);
    router.push("/checkout");
  };

  if (!mounted) {
    return (
      <main className="min-h-screen bg-surface pt-36 pb-32 flex items-center justify-center">
        <div className="animate-pulse font-body text-muted">
          Loading your cart…
        </div>
      </main>
    );
  }

  const total = cartTotal(items);
  const installTotal = installationTotal(items);

  return (
    <main className="min-h-screen bg-surface pt-28 md:pt-36 pb-32">
      <div className="container-edit max-w-6xl mx-auto">
        <h1 className="font-display font-extrabold text-3xl md:text-5xl tracking-tight mb-2 text-[rgb(var(--fg))]">
          Your Cart
        </h1>
        <p className="font-body text-muted mb-10">
          {items.length === 0
            ? "Your cart is empty."
            : `${cartCount(items)} item${cartCount(items) === 1 ? "" : "s"} ready to order.`}
        </p>

        {items.length === 0 ? (
          <div className="border line-rule bg-card rounded-3xl p-10 text-center">
            <p className="font-body text-muted mb-6">
              Browse our hardware and add products to your cart.
            </p>
            <Link
              href="/products"
              className="inline-flex items-center justify-center px-8 py-4 rounded-full bg-[#02d683] text-ink font-display font-bold hover:scale-[1.02] transition-transform"
            >
              Browse products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <ul className="lg:col-span-8 space-y-4">
              {items.map((item) => (
                <li
                  key={lineKey(item)}
                  className="border line-rule bg-card rounded-3xl p-4 sm:p-5 flex gap-4 sm:gap-6"
                >
                  <Link
                    href={`/products/${encodeURIComponent(item.model.toLowerCase())}`}
                    className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-2xl bg-surface border line-rule flex items-center justify-center overflow-hidden"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-contain"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex justify-between gap-4">
                      <div className="min-w-0">
                        <h2 className="font-display font-bold text-lg truncate">
                          {item.model}
                        </h2>
                        <p className="font-body text-sm text-muted line-clamp-2">
                          {item.name}
                        </p>
                        {(item.colors?.length || 0) > 1 ? (
                          <label className="mt-2 inline-flex items-center gap-2 font-body text-sm">
                            <span className="text-muted">Color</span>
                            <select
                              aria-label={`Color of ${item.model}`}
                              value={item.color || ""}
                              onChange={(e) => setColor(lineKey(item), e.target.value)}
                              className={`bg-surface border rounded-lg px-2 py-1 text-sm outline-none focus:border-[#02d683] ${
                                needsColor(item) ? "border-red-500" : "line-rule"
                              }`}
                            >
                              {!item.color && <option value="">Choose a colour</option>}
                              {item.colors!.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                          </label>
                        ) : (
                          item.color && (
                            <p className="mt-1 font-body text-sm">
                              <span className="text-muted">Color:</span> {item.color}
                            </p>
                          )
                        )}
                      </div>
                      <p className="font-display font-bold whitespace-nowrap">
                        {money(item.price * item.quantity)}
                      </p>
                    </div>

                    {item.installation && (
                      <label
                        className={`mt-3 flex items-center justify-between gap-3 border line-rule rounded-xl px-3 py-2 ${
                          item.installation.required ? "" : "cursor-pointer"
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <input
                            type="checkbox"
                            aria-label={`Installation for ${item.model}`}
                            checked={hasInstallation(item)}
                            disabled={item.installation.required}
                            onChange={(e) => setInstallation(lineKey(item), e.target.checked)}
                            className="h-4 w-4 accent-[#02d683] shrink-0"
                          />
                          <span className="font-body text-sm truncate">
                            Installation{" "}
                            <span className="text-muted text-xs">
                              {money(item.installation.price)}{" "}
                              {item.installation.priceType === "per_order" ? "per order" : "per unit"}
                              {item.installation.required ? " · included" : ""}
                            </span>
                          </span>
                        </span>
                        <span className="font-body text-sm whitespace-nowrap">
                          {hasInstallation(item) ? `+${money(installationCost(item))}` : "—"}
                        </span>
                      </label>
                    )}

                    <div className="mt-auto pt-4 flex items-center justify-between gap-4">
                      <div className="inline-flex items-center border line-rule rounded-full">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.model}`}
                          onClick={() =>
                            item.quantity > 1
                              ? setQuantity(lineKey(item), item.quantity - 1)
                              : removeItem(lineKey(item))
                          }
                          className="w-9 h-9 flex items-center justify-center text-lg hover:text-[#02d683]"
                        >
                          −
                        </button>
                        <QtyInput
                          label={`Quantity of ${item.model}`}
                          value={item.quantity}
                          onCommit={(n) => setQuantity(lineKey(item), n)}
                        />
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.model}`}
                          onClick={() =>
                            setQuantity(lineKey(item), item.quantity + 1)
                          }
                          disabled={item.quantity >= MAX_QTY}
                          className="w-9 h-9 flex items-center justify-center text-lg hover:text-[#02d683] disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-body text-xs text-muted hidden sm:inline">
                          {money(item.price)} each
                        </span>
                        <button
                          type="button"
                          onClick={() => removeItem(lineKey(item))}
                          className="font-body text-sm text-red-500 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => {
                    clear();
                  }}
                  className="font-body text-sm text-muted hover:text-red-500"
                >
                  Clear cart
                </button>
              </li>
            </ul>

            <aside className="lg:col-span-4 border line-rule bg-card rounded-3xl p-6 lg:sticky lg:top-32">
              <h2 className="font-display font-bold text-xl mb-5">
                Order summary
              </h2>
              <div className="space-y-3 font-body text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">Products</span>
                  <span>{money(total - installTotal)}</span>
                </div>
                {installTotal > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted">Installation</span>
                    <span>{money(installTotal)}</span>
                  </div>
                )}
                {/* Hidden for now. Remove this comment wrapper to show it again.
                <div className="flex justify-between text-muted">
                  <span>Taxes</span>
                  <span>Confirmed by our team</span>
                </div>
                */}
              </div>
              {/* Delivery note only; the delivery fee is shown on the checkout page */}
              <div className="mt-5 flex items-center gap-3 rounded-2xl bg-signal/10 border border-signal/25 px-4 py-3">
                <span className="shrink-0 w-9 h-9 rounded-full bg-signal text-ink flex items-center justify-center">
                  <Truck className="w-[18px] h-[18px]" aria-hidden="true" />
                </span>
                <div className="font-body leading-tight">
                  <p className="text-sm font-semibold">Same day shipping</p>
                  <p className="text-xs text-muted mt-0.5">Shipping time up to 7 days across Canada</p>
                </div>
              </div>
              <div className="flex justify-between items-baseline border-t line-rule mt-5 pt-5">
                <span className="font-display font-bold">Total (CAD)</span>
                <span className="font-display font-extrabold text-2xl">
                  {money(total)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                disabled={paying}
                className="w-full mt-6 py-4 rounded-full bg-[#02d683] text-ink font-display font-bold hover:scale-[1.02] transition-transform disabled:opacity-60 disabled:cursor-not-allowed shadow-md"
              >
                {paying
                  ? "Opening checkout…"
                  : isAuthed
                    ? "Proceed to payment"
                    : "Sign in to check out"}
              </button>
              <p className="font-body text-xs text-muted mt-3 text-center">
                Secure card payment through Stripe. Delivery and GST are added
                at checkout (plus a 2% card processing fee on credit cards; no
                fee on debit cards), where you also enter your delivery address.
              </p>
              <Link
                href="/products"
                className="block text-center font-body text-sm text-muted hover:text-[#02d683] mt-4"
              >
                Continue shopping
              </Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
