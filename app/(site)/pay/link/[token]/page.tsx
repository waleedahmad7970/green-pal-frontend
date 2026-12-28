"use client";

// The customer's pay page for a payment link made in Admin > Payment Links.
// The customer picks debit card (amount + GST) or credit card (+ 2% card processing fee and GST on it),
// then Stripe opens for that; Stripe only accepts the chosen type of card.
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import CardChoice, { type CardType } from "@/components/pay/CardChoice";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

type CardTotals = { processingFee: number; gst: number; total: number };
interface PublicLink {
  title: string;
  description?: string;
  amount: number;
  currency: string;
  customerName?: string;
  status: "active" | "paid" | "cancelled";
  byCard: { credit: CardTotals; debit: CardTotals };
  cardFee?: boolean; // false: card fee switched off for this link, no debit/credit choice
}

export default function PayLinkPage() {
  const { token } = useParams<{ token: string }>();
  const [link, setLink] = useState<PublicLink | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [paying, setPaying] = useState(false);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/payment-links/public/${encodeURIComponent(token)}`, { cache: "no-store" });
      if (res.status === 404) return setState("missing");
      const body = await res.json();
      if (!res.ok) throw new Error(body?.message);
      setLink(body.data);
      setState("ready");
    } catch {
      setState("error");
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const pay = async (cardType: CardType) => {
    setPaying(true);
    setMessage("");
    try {
      const res = await fetch(`${API_URL}/payment-links/public/${encodeURIComponent(token)}/pay`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cardType }),
      });
      const body = await res.json();
      if (!res.ok || !body?.data?.url) throw new Error(body?.message || "Could not open the payment page.");
      window.location.href = body.data.url;
    } catch (e: any) {
      setMessage(e?.message || "Could not open the payment page. Please try again.");
      setPaying(false);
    }
  };

  if (state === "loading") {
    return <main className="min-h-screen bg-surface pt-40 text-center font-body text-muted">Loading…</main>;
  }
  if (state !== "ready" || !link) {
    return (
      <main className="min-h-screen bg-surface pt-40 pb-24 px-4 text-center font-body">
        <h1 className="font-display font-extrabold text-3xl mb-3">{state === "missing" ? "Payment link not found" : "Something went wrong"}</h1>
        <p className="text-muted mb-6">
          {state === "missing" ? "Please check the link, or contact us for a new one." : "Please refresh the page or try again shortly."}
        </p>
        <Link href="/contact" className="text-[#02a868] font-semibold">Contact us</Link>
      </main>
    );
  }

  const currency = link.currency.toUpperCase();
  const money = (n: number) => new Intl.NumberFormat("en-CA", { style: "currency", currency }).format(n || 0);

  return (
    <main className="min-h-screen bg-surface pt-32 pb-24">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        <div className="border line-rule bg-card rounded-3xl p-6 sm:p-8">
          <p className="font-body text-xs uppercase tracking-wider text-muted">Payment to Greenpal</p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl mt-1">{link.title}</h1>
          {link.customerName && <p className="font-body text-sm text-muted mt-1">For {link.customerName}</p>}
          {link.description && <p className="font-body text-sm text-muted mt-3 whitespace-pre-line">{link.description}</p>}

          <div className="font-body text-sm space-y-1.5 mt-6 border-t line-rule pt-4">
            <div className="flex justify-between">
              <span className="text-muted">Amount</span>
              <span>{money(link.amount)}</span>
            </div>
            {link.byCard.debit.gst > 0 && (
              <div className="flex justify-between">
                <span className="text-muted">GST (5%)</span>
                <span>{money(link.byCard.debit.gst)}</span>
              </div>
            )}
          </div>

          {link.status === "active" ? (
            <CardChoice byCard={link.byCard} currency={currency} paying={paying} onPay={pay} cardFee={link.cardFee !== false} />
          ) : (
            <div className="mt-6 rounded-2xl border line-rule bg-surface px-5 py-4 font-body text-sm">
              {link.status === "paid"
                ? "This payment link has already been paid. Thank you!"
                : "This payment link is no longer active. Please contact us for a new one."}
            </div>
          )}
          {message && <p className="font-body text-sm text-red-500 text-center mt-3">{message}</p>}
        </div>
        <p className="font-body text-xs text-muted text-center mt-6">
          Questions? <a href="mailto:info@thegreenpal.ca" className="text-[#02a868]">info@thegreenpal.ca</a> · 780-719-5725
        </p>
      </div>
    </main>
  );
}
