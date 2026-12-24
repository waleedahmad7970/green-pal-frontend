"use client";

// "How will you pay?" on the customer's pay pages (invoices, payment links).
// Debit card: no fee. Credit card: + 2% card processing fee and GST on it.
// Stripe then only accepts the chosen type of card, so the choice decides the fee.
// cardFee false (switched off in Admin): no choice, one Pay button, every card accepted.
import { useState } from "react";

export type CardType = "credit" | "debit";
type Totals = { processingFee: number; gst: number; total: number };

const money = (n: number, currency = "CAD") =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency }).format(n || 0);

export default function CardChoice({
  byCard,
  currency = "CAD",
  paying,
  onPay,
  cardFee = true,
}: {
  byCard: { credit: Totals; debit: Totals };
  currency?: string;
  paying: boolean;
  onPay: (cardType: CardType) => void;
  cardFee?: boolean;
}) {
  const [cardType, setCardType] = useState<CardType>("debit");
  const feeGst = Math.round((byCard.credit.gst - byCard.debit.gst) * 100) / 100;
  const chosen = byCard[cardType];

  if (!cardFee) {
    return (
      <div className="mt-6">
        <button
          type="button"
          onClick={() => onPay("debit")}
          disabled={paying}
          className="w-full py-4 rounded-full bg-[#02d683] text-ink font-display font-bold hover:scale-[1.02] transition-transform disabled:opacity-60 shadow-md"
        >
          {paying ? "Opening secure payment…" : `Pay ${money(byCard.debit.total, currency)}`}
        </button>
        <p className="font-body text-xs text-muted text-center mt-3">
          Secure card payment by Stripe. Debit and credit cards accepted, no card fee.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <p className="font-display font-bold mb-3">How will you pay?</p>
      <div className="grid sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Card type">
        {(
          [
            ["debit", "Debit card", "No card fee"],
            [
              "credit",
              "Credit card",
              `Includes 2% card processing fee ${money(byCard.credit.processingFee, currency)}${feeGst > 0 ? ` + GST ${money(feeGst, currency)}` : ""}`,
            ],
          ] as const
        ).map(([type, title, note]) => (
          <button
            key={type}
            type="button"
            role="radio"
            aria-checked={cardType === type}
            onClick={() => setCardType(type)}
            className={`text-left rounded-2xl border px-4 py-3 font-body transition-colors ${
              cardType === type ? "border-[#02d683] bg-[#02d683]/10" : "line-rule bg-surface hover:border-[#02d683]/60"
            }`}
          >
            <span className="flex items-center justify-between gap-3">
              <span className="font-semibold">{title}</span>
              <span className="font-semibold">{money(byCard[type].total, currency)}</span>
            </span>
            <span className="block text-xs text-muted mt-0.5">{note}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onPay(cardType)}
        disabled={paying}
        className="w-full mt-5 py-4 rounded-full bg-[#02d683] text-ink font-display font-bold hover:scale-[1.02] transition-transform disabled:opacity-60 shadow-md"
      >
        {paying ? "Opening secure payment…" : `Pay ${money(chosen.total, currency)} by ${cardType} card`}
      </button>
      <p className="font-body text-xs text-muted text-center mt-3">
        Secure card payment by Stripe. Only a {cardType} card will be accepted on the next page.
      </p>
    </div>
  );
}
