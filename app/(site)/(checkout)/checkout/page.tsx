"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAdminAuth } from "@/lib/admin/auth";
import { cartCount, hasInstallation, installationCost, lineKey, needsColor, useCartStore } from "@/lib/site/useCartStore";
import { createEmbeddedCheckout, type CheckoutAmounts } from "@/lib/site/services/cart";
import { getStripe } from "@/lib/stripe/client";
import { SHIPPING } from "@/lib/site/shipping";

const money = (n: number) => `$${n.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function CheckoutPage() {
  const router = useRouter();
  const { isAuthed } = useAdminAuth();
  const { items } = useCartStore();
  const [mounted, setMounted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  // Delivery fee and total from the backend, the same amounts Stripe charges
  const [amounts, setAmounts] = useState<CheckoutAmounts | null>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => setMounted(true), []);

  // A cart line still waiting for its colour is fixed on the cart page first
  const missingColor = items.some(needsColor);

  // Must be logged in and have items with their colours chosen; otherwise go back
  useEffect(() => {
    if (!mounted) return;
    if (!isAuthed) router.replace(`/login?redirect=${encodeURIComponent("/checkout")}`);
    else if (items.length === 0 || missingColor) router.replace("/cart");
  }, [mounted, isAuthed, items.length, missingColor, router]);

  // Create the payment session once and load Stripe's form into this page
  useEffect(() => {
    if (!mounted || !isAuthed || items.length === 0 || missingColor || started.current) return;
    started.current = true;
    let embedded: { destroy: () => void } | null = null;
    let cancelled = false;

    (async () => {
      try {
        const stripe = await getStripe();
        if (!stripe) throw new Error("Stripe could not be loaded");
        const checkout = await stripe.initEmbeddedCheckout({
          fetchClientSecret: () => createEmbeddedCheckout(items, (a) => !cancelled && setAmounts(a)),
        });
        if (cancelled) return checkout.destroy();
        embedded = checkout;
        if (mountRef.current) checkout.mount(mountRef.current);
        setLoading(false);
      } catch (e: any) {
        if (!cancelled) {
          setError("Could not load the payment form. Please go back to your cart and try again.");
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      try {
        embedded?.destroy();
      } catch {
        /* ignore */
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, isAuthed]);

  if (!mounted || !isAuthed || items.length === 0) {
    return (
      <main className="min-h-screen bg-surface pt-36 pb-32 flex items-center justify-center">
        <div className="animate-pulse font-body text-muted">Loading checkout…</div>
      </main>
    );
  }

  // Delivery fee ($50 per station, or $10 for Swag-only orders) is decided by the backend
  const fee = amounts?.shippingFee ?? null;
  // GST on products, installation and delivery, also decided by the backend
  const gst = amounts?.gst ?? null;
  const total = amounts ? amounts.total : null;

  return (
    <main className="min-h-screen bg-surface pt-32 pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Link href="/cart" className="font-body text-sm text-muted hover:text-[#02d683]">
          ← Back to cart
        </Link>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl mt-3 mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <section className="lg:col-span-7 order-2 lg:order-1">
            {loading && <div className="animate-pulse font-body text-muted py-10">Loading secure payment form…</div>}
            {error && (
              <div className="border line-rule bg-card rounded-2xl p-6 font-body text-sm">
                <p className="mb-3">{error}</p>
                <Link href="/cart" className="text-[#02d683] font-semibold">
                  Return to cart
                </Link>
              </div>
            )}
            <div ref={mountRef} />
          </section>

          <aside className="lg:col-span-5 order-1 lg:order-2 border line-rule bg-card rounded-3xl p-6 h-fit">
            <h2 className="font-display font-bold text-xl mb-5">Order summary ({cartCount(items)} items)</h2>
            <ul className="space-y-3 font-body text-sm">
              {items.map((i) => (
                <li key={lineKey(i)}>
                  <div className="flex justify-between gap-4">
                    <span>
                      <span className="font-semibold">{i.name}</span>
                      {i.color && <span className="text-muted"> · {i.color}</span>}{" "}
                      <span className="text-muted">× {i.quantity}</span>
                    </span>
                    <span>{money(i.price * i.quantity)}</span>
                  </div>
                  {hasInstallation(i) && (
                    <div className="flex justify-between gap-4 mt-1 pl-3">
                      <span className="text-signal-dim font-medium">
                        Installation{" "}
                        {i.installation?.priceType === "per_order" ? "(per order)" : `× ${i.quantity}`}
                      </span>
                      <span>{money(installationCost(i))}</span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
            <div className="flex justify-between gap-4 font-body text-sm border-t line-rule mt-4 pt-4">
              <span>
                Delivery
                <span className="block text-xs text-muted">{SHIPPING.label}</span>
              </span>
              <span>{fee === null ? "…" : money(fee)}</span>
            </div>
            {/* hidden only if the backend sent no GST at all */}
            {!(amounts && amounts.gst === null) && (
              <div className="flex justify-between gap-4 font-body text-sm mt-3">
                <span>{amounts?.gstLabel || "GST (5%)"}</span>
                <span>{gst === null ? "…" : money(gst)}</span>
              </div>
            )}
            <div className="flex justify-between items-baseline border-t line-rule mt-5 pt-5">
              <span className="font-display font-bold">Total (CAD)</span>
              <span className="font-display font-extrabold text-2xl">{total === null ? "…" : money(total)}</span>
            </div>
            <p className="font-body text-xs text-muted mt-3">Shipping time up to 7 days across Canada. Delivery is $50 per station ($10 for Swag-only orders). GST applies to products and delivery.</p>
          </aside>
        </div>
      </div>
    </main>
  );
}
