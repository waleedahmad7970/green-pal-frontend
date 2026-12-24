"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAdminAuth } from "@/lib/admin/auth";
import { cartCount, hasInstallation, installationCost, lineKey, needsColor, useCartStore } from "@/lib/site/useCartStore";
import { createEmbeddedCheckout, type CardType, type CheckoutAmounts } from "@/lib/site/services/cart";
import { getStripe } from "@/lib/stripe/client";
import { SHIPPING } from "@/lib/site/shipping";
import { fetchPaymentCharges } from "@/lib/site/services/paymentSettings";
import type { Charges } from "@/lib/helpers/cardFee";

const money = (n: number) => `$${n.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function CheckoutPage() {
  const router = useRouter();
  const { isAuthed } = useAdminAuth();
  const { items } = useCartStore();
  const [mounted, setMounted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  // How the customer pays: credit card (+ 2% card processing fee) or debit card (no fee).
  // Stripe refuses a card of the other type, so the choice decides the fee.
  const [cardType, setCardType] = useState<CardType | null>(null);
  // Bumped to load the payment form again after it failed (same card type)
  const [attempt, setAttempt] = useState(0);
  // Delivery fee and total from the backend, the same amounts Stripe charges
  const [amounts, setAmounts] = useState<CheckoutAmounts | null>(null);
  // Both totals, kept after the first session so the choice can show them
  const [byCard, setByCard] = useState<CheckoutAmounts["byCard"]>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  // Admin > Tax & fee settings for shop orders (null while loading). Card fee off: no choice,
  // the form loads straight away and takes every card; GST off: no GST line.
  const [charges, setCharges] = useState<Charges | null>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    let gone = false;
    fetchPaymentCharges().then((c) => {
      if (gone) return;
      setCharges(c.shop);
      if (!c.shop.cardFee) setCardType("debit"); // the server makes it "any card, no fee"
    });
    return () => {
      gone = true;
    };
  }, []);

  // A cart line still waiting for its colour is fixed on the cart page first
  const missingColor = items.some(needsColor);

  // Must be logged in and have items with their colours chosen; otherwise go back
  useEffect(() => {
    if (!mounted) return;
    if (!isAuthed) router.replace(`/login?redirect=${encodeURIComponent("/checkout")}`);
    else if (items.length === 0 || missingColor) router.replace("/cart");
  }, [mounted, isAuthed, items.length, missingColor, router]);

  // Once the customer picks credit or debit: create the payment session and load Stripe's form.
  // Picking the other type makes a new session for it.
  useEffect(() => {
    if (!mounted || !isAuthed || items.length === 0 || missingColor || !cardType) return;
    let embedded: { destroy: () => void } | null = null;
    let cancelled = false;
    setLoading(true);
    setError("");
    setAmounts(null);

    (async () => {
      try {
        const stripe = await getStripe();
        if (!stripe) throw new Error("Stripe could not be loaded");
        const checkout = await stripe.initEmbeddedCheckout({
          fetchClientSecret: () =>
            createEmbeddedCheckout(
              items,
              (a) => {
                if (cancelled) return;
                setAmounts(a);
                if (a.byCard) setByCard(a.byCard);
              },
              cardType,
            ),
        });
        if (cancelled) return checkout.destroy();
        embedded = checkout;
        if (mountRef.current) checkout.mount(mountRef.current);
        setLoading(false);
      } catch (e: any) {
        if (!cancelled) {
          setError("Could not load the payment form. Please pick your card type again, or go back to your cart.");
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
  }, [mounted, isAuthed, cardType, attempt]);

  if (!mounted || !isAuthed || items.length === 0) {
    return (
      <main className="min-h-screen bg-surface pt-36 pb-32 flex items-center justify-center">
        <div className="animate-pulse font-body text-muted">Loading checkout…</div>
      </main>
    );
  }

  // Delivery fee ($50 per station, or $10 for Swag-only orders) is decided by the backend
  const fee = amounts?.shippingFee ?? null;
  // 2% card processing fee and GST (on products, installation, delivery and the fee), also from the backend
  const processingFee = amounts?.processingFee ?? null;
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
            <h2 className="font-display font-bold text-xl mb-3">{charges && !charges.cardFee ? "Payment" : "How will you pay?"}</h2>
            {!charges && <div className="animate-pulse font-body text-muted py-4">Loading…</div>}
            {charges && !charges.cardFee && (
              <p className="font-body text-sm text-muted mb-4">Secure card payment by Stripe. Debit and credit cards accepted, no card fee.</p>
            )}
            {charges?.cardFee && (
              <div className="grid sm:grid-cols-2 gap-3 mb-6" role="radiogroup" aria-label="Card type">
                {(
                  [
                    ["debit", "Debit card", "No card fee"],
                    ["credit", "Credit card", "+ 2% card processing fee"],
                  ] as const
                ).map(([type, title, note]) => (
                  <button
                    key={type}
                    type="button"
                    role="radio"
                    aria-checked={cardType === type}
                    onClick={() => {
                      // the same type again only reloads after an error (otherwise the form is already there)
                      if (type === cardType && error) setAttempt((n) => n + 1);
                      setCardType(type);
                    }}
                    disabled={loading && cardType !== type}
                    className={`text-left rounded-2xl border px-4 py-3 font-body transition-colors disabled:opacity-60 ${
                      cardType === type ? "border-[#02d683] bg-[#02d683]/10" : "line-rule bg-card hover:border-[#02d683]/60"
                    }`}
                  >
                    <span className="flex items-center justify-between gap-3">
                      <span className="font-semibold">{title}</span>
                      {byCard && <span className="font-semibold">{money(byCard[type].total)}</span>}
                    </span>
                    <span className="block text-xs text-muted mt-0.5">{note}</span>
                  </button>
                ))}
              </div>
            )}
            {charges?.cardFee && !cardType && (
              <p className="font-body text-sm text-muted py-4">
                Choose debit or credit card to continue. Stripe only accepts the type of card you choose.
              </p>
            )}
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
            {/* credit card only; hidden for debit and if the backend sent no card fee at all */}
            {charges?.cardFee !== false && cardType === "credit" && !(amounts && amounts.processingFee === null) && (
              <div className="flex justify-between gap-4 font-body text-sm mt-3">
                <span>{amounts?.processingFeeLabel || "Card processing fee (2%)"}</span>
                <span>{processingFee === null ? "…" : money(processingFee)}</span>
              </div>
            )}
            {/* hidden if GST is switched off for shop orders, or the backend sent no GST at all */}
            {charges?.gst !== false && !(amounts && amounts.gst === null) && (
              <div className="flex justify-between gap-4 font-body text-sm mt-3">
                <span>{amounts?.gstLabel || "GST (5%)"}</span>
                <span>{gst === null ? "…" : money(gst)}</span>
              </div>
            )}
            <div className="flex justify-between items-baseline border-t line-rule mt-5 pt-5">
              <span className="font-display font-bold">Total (CAD)</span>
              <span className="font-display font-extrabold text-2xl">{total === null ? "…" : money(total)}</span>
            </div>
            <p className="font-body text-xs text-muted mt-3">
              Shipping time up to 7 days across Canada. Delivery is $50 per station ($10 for Swag-only orders).
              {charges?.cardFee !== false && " A 2% card processing fee applies to credit cards only."}
              {charges?.gst !== false && (charges?.cardFee !== false ? " GST applies to products, delivery and the card fee." : " GST applies to products and delivery.")}
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
