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
import CardTypeOption from "@/components/pay/CardTypeOption";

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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* left: what is being paid for (stays in view on desktop) */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <aside className="border line-rule bg-card rounded-3xl p-6">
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

          {/* right: how to pay, then the secure payment form */}
          <div className="lg:col-span-7 space-y-8">
            <section>
              <h2 className="font-display font-bold text-xl mb-3">{charges && !charges.cardFee ? "Payment" : "How will you pay?"}</h2>
              {!charges && <div className="animate-pulse font-body text-muted py-4">Loading…</div>}
              {charges && !charges.cardFee && (
                <p className="font-body text-sm text-muted">Secure card payment by Stripe. Debit and credit cards accepted, no card fee.</p>
              )}
              {charges?.cardFee && (
                <div className="grid grid-cols-1 min-[480px]:grid-cols-2 gap-5 sm:gap-6 pt-2" role="radiogroup" aria-label="Card type">
                  {(
                    [
                      ["debit", "No card fee"],
                      ["credit", "+ 2% card processing fee"],
                    ] as const
                  ).map(([type, note]) => (
                    <CardTypeOption
                      key={type}
                      type={type}
                      selected={cardType === type}
                      total={byCard ? money(byCard[type].total) : undefined}
                      note={note}
                      onSelect={() => {
                        // the same type again only reloads after an error (otherwise the form is already there)
                        if (type === cardType && error) setAttempt((n) => n + 1);
                        setCardType(type);
                      }}
                      disabled={loading && cardType !== type}
                    />
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2 className="font-display font-bold text-xl mb-3 flex items-center gap-2">
                <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#02a868]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="4" y="10" width="16" height="11" rx="2" />
                  <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                </svg>
                Secure payment
              </h2>
              {/* which card works below, and a one-click switch (Stripe's own error for the wrong type is
                  "The card funding type is not accepted", which we cannot change) */}
              {charges?.cardFee && cardType && (
                <div
                  role="note"
                  className="mb-4 flex flex-col sm:flex-row sm:items-center gap-3 rounded-2xl border border-[#02d683]/40 bg-[#02d683]/10 px-4 py-3 font-body text-sm"
                >
                  <span className="flex items-start gap-2.5 flex-1">
                    <svg viewBox="0 0 24 24" className="w-5 h-5 mt-0.5 shrink-0 text-[#02a868]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
                      <path d="M2.5 10h19M6.5 15h4" />
                    </svg>
                    <span>
                      <span className="font-semibold">You chose {cardType === "debit" ? "Debit card" : "Credit card"}.</span> Only{" "}
                      {cardType === "debit" ? "debit cards" : "credit cards"} work below.{" "}
                      <span className="text-muted">
                        If Stripe says &ldquo;card funding type is not accepted&rdquo;, your card is a{" "}
                        {cardType === "debit" ? "credit card" : "debit or prepaid card"}.
                      </span>
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setCardType(cardType === "debit" ? "credit" : "debit")}
                    disabled={loading}
                    className="shrink-0 self-start sm:self-auto rounded-full border border-[#02d683] px-4 py-2 font-semibold text-[#02a868] hover:bg-[#02d683] hover:text-ink transition-colors disabled:opacity-60"
                  >
                    {cardType === "debit" ? "Paying by credit card? Switch →" : "Paying by debit card? Switch →"}
                  </button>
                </div>
              )}
              {charges?.cardFee && !cardType && (
                <div className="border-2 border-dashed line-rule rounded-3xl px-6 py-14 text-center font-body">
                  <span className="mx-auto mb-4 flex items-center justify-center w-12 h-12 rounded-full bg-[#02d683]/15 text-[#02a868]">
                    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="4" y="10" width="16" height="11" rx="2" />
                      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                    </svg>
                  </span>
                  <p className="font-display font-bold text-lg">Pick a card to continue</p>
                  <p className="text-sm text-muted mt-1 max-w-sm mx-auto">
                    Choose debit or credit card to continue. Stripe only accepts the type of card you choose.
                  </p>
                </div>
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
          </div>
        </div>
      </div>
    </main>
  );
}
