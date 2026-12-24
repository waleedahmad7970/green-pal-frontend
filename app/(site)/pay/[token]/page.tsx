"use client";

// The customer's Pay now page for an invoice sent from Admin (link in the invoice email and PDF).
// Shows the invoice; the customer picks debit card (the invoice amount) or credit card (+ the 2% card
// processing fee and GST on it), then Stripe opens for that. After paying, Stripe comes back here with ?paid=1.
import { useCallback, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import CardChoice, { type CardType } from "@/components/pay/CardChoice";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

interface PublicInvoice {
  number: string;
  status: "sent" | "pending" | "overdue" | "paid" | "cancelled";
  customerName: string;
  items: { description: string; detail?: string; quantity: number; unitPrice: number; total: number }[];
  subtotal: number;
  delivery: number;
  processingFee?: number; // set once paid by card
  gst: number;
  amount: number;
  // what each card type pays (null when paid or cancelled)
  byCard?: { credit: CardTotals; debit: CardTotals } | null;
  cardFee?: boolean; // false: card fee switched off for this invoice, no debit/credit choice
  issuedAt?: string;
  dueAt?: string;
  paidAt?: string;
  notes?: string;
  business: { name: string; email: string; phone: string; website: string; gstNumber: string; terms: string };
}

type CardTotals = { processingFee: number; gst: number; total: number };

const money = (n: number) => new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(n || 0);
const date = (v?: string) => {
  if (!v) return "";
  const d = /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(`${v}T12:00:00`) : new Date(v);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric" });
};

export default function PayInvoicePage() {
  const { token } = useParams<{ token: string }>();
  const justPaid = useSearchParams().get("paid") === "1";
  const [invoice, setInvoice] = useState<PublicInvoice | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [paying, setPaying] = useState(false);
  const [message, setMessage] = useState("");

  // How many times the page looked again after coming back from Stripe
  const [checks, setChecks] = useState(0);
  const MAX_CHECKS = 8; // about 30 seconds

  // quiet: a later check while the invoice is already on screen. A failed check then keeps the
  // page as it is (a customer who just paid must not see "Something went wrong").
  const load = useCallback(
    async (quiet = false) => {
      try {
        const res = await fetch(`${API_URL}/invoices/public/${encodeURIComponent(token)}`, { cache: "no-store" });
        if (res.status === 404) return quiet ? undefined : setState("missing");
        const body = await res.json();
        if (!res.ok) throw new Error(body?.message);
        setInvoice(body.data);
        setState("ready");
      } catch {
        if (!quiet) setState("error");
      }
    },
    [token],
  );

  useEffect(() => {
    load();
  }, [load]);

  // Just back from Stripe: the payment is confirmed a few seconds later, so look again (a few times)
  useEffect(() => {
    if (!justPaid || !invoice || invoice.status === "paid" || checks >= MAX_CHECKS) return;
    const t = setTimeout(() => {
      setChecks((n) => n + 1);
      load(true);
    }, 4000);
    return () => clearTimeout(t);
  }, [justPaid, invoice, load, checks]);

  const pay = async (cardType: CardType) => {
    setPaying(true);
    setMessage("");
    try {
      const res = await fetch(`${API_URL}/invoices/public/${encodeURIComponent(token)}/pay`, {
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
    return <main className="min-h-screen bg-surface pt-40 text-center font-body text-muted">Loading your invoice…</main>;
  }
  if (state !== "ready" || !invoice) {
    return (
      <main className="min-h-screen bg-surface pt-40 px-6 text-center font-body">
        <h1 className="font-display font-extrabold text-3xl mb-3">{state === "missing" ? "Invoice not found" : "Something went wrong"}</h1>
        <p className="text-muted mb-6">
          {state === "missing" ? "This payment link is not valid. Please check the link in your email." : "Please refresh the page or try again shortly."}
        </p>
        <Link href="/contact" className="text-[#02a868] font-semibold">Contact us</Link>
      </main>
    );
  }

  const b = invoice.business;
  const paid = invoice.status === "paid";
  const cancelled = invoice.status === "cancelled";
  const byCard = !paid && !cancelled ? invoice.byCard || null : null;

  return (
    <main className="min-h-screen bg-surface pt-32 pb-24">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        {(paid || justPaid) && !cancelled && (
          <div className="mb-6 rounded-2xl border border-[#02d683]/40 bg-[#02d683]/10 px-5 py-4 font-body">
            <p className="font-semibold">{paid ? "Thank you, this invoice is paid." : "Thank you! Your payment is being confirmed."}</p>
            <p className="text-sm text-muted mt-1">
              {paid
                ? `Paid on ${date(invoice.paidAt)}. A receipt was sent to your email.`
                : checks >= MAX_CHECKS
                  ? "We are still confirming your payment. Please do not pay again: you will get an email as soon as it is confirmed."
                  : "This page updates in a few seconds. A receipt is sent to your email."}
            </p>
          </div>
        )}
        {cancelled && (
          <div className="mb-6 rounded-2xl border border-red-400/40 bg-red-400/10 px-5 py-4 font-body">
            <p className="font-semibold">This invoice was cancelled.</p>
            <p className="text-sm text-muted mt-1">Please contact us if you have any questions.</p>
          </div>
        )}

        <div className="border line-rule bg-card rounded-3xl p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div className="font-body">
              <p className="font-display font-bold text-lg">{b.name}</p>
              {b.gstNumber && <p className="text-xs text-muted">GST/HST No. {b.gstNumber}</p>}
            </div>
            <div className="text-right font-body">
              <p className="text-xs uppercase tracking-wider text-muted">Invoice</p>
              <p className="font-mono font-semibold">{invoice.number}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 font-body text-sm mb-6">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted">Bill to</p>
              <p className="font-semibold">{invoice.customerName}</p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-wider text-muted">{paid ? "Issued" : "Due"}</p>
              <p className={`font-semibold ${invoice.status === "overdue" ? "text-red-500" : ""}`}>
                {paid ? date(invoice.issuedAt) : date(invoice.dueAt)}
                {invoice.status === "overdue" && " (overdue)"}
              </p>
            </div>
          </div>

          <ul className="divide-y line-rule border-y line-rule font-body text-sm">
            {invoice.items.map((i, idx) => (
              <li key={idx} className="py-3 flex justify-between gap-4">
                <div>
                  <p className="font-semibold">{i.description}</p>
                  {i.detail && <p className="text-xs text-muted">{i.detail}</p>}
                  <p className="text-xs text-muted">
                    {i.quantity} × {money(i.unitPrice)}
                  </p>
                </div>
                <p className="shrink-0">{money(i.total)}</p>
              </li>
            ))}
          </ul>

          <div className="font-body text-sm space-y-1.5 mt-4">
            <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{money(invoice.subtotal)}</span></div>
            {invoice.delivery > 0 && (
              <div className="flex justify-between"><span className="text-muted">Delivery</span><span>{money(invoice.delivery)}</span></div>
            )}
            {(invoice.processingFee || 0) > 0 && (
              <div className="flex justify-between"><span className="text-muted">Card processing fee (2%)</span><span>{money(invoice.processingFee || 0)}</span></div>
            )}
            {invoice.gst > 0 && (
              <div className="flex justify-between"><span className="text-muted">GST (5%)</span><span>{money(invoice.gst)}</span></div>
            )}
            <div className="flex justify-between items-baseline border-t line-rule pt-3 mt-3">
              <span className="font-display font-bold">{paid ? "Total paid (CAD)" : "Amount due (CAD)"}</span>
              <span className="font-display font-extrabold text-2xl">{money(invoice.amount)}</span>
            </div>
          </div>

          {invoice.notes && <p className="font-body text-sm text-muted mt-5 whitespace-pre-line">{invoice.notes}</p>}

          {!paid && !cancelled && !justPaid && byCard && <CardChoice byCard={byCard} paying={paying} onPay={pay} cardFee={invoice.cardFee !== false} />}
          {message && <p className="font-body text-sm text-red-500 text-center mt-3">{message}</p>}
          {b.terms && <p className="font-body text-xs text-muted mt-6">{b.terms}</p>}
        </div>

        <p className="font-body text-xs text-muted text-center mt-6">
          Questions? {b.email && <a href={`mailto:${b.email}`} className="text-[#02a868]">{b.email}</a>}
          {b.phone && ` · ${b.phone}`}
        </p>
      </div>
    </main>
  );
}
