// "Customer pays by debit card $X or by credit card $Y": what an amount costs the customer,
// with the GST and card fee switches of that payment (Admin > Settings > Tax & fee settings,
// or the checkboxes on the form). The server works the real amount out again.
import { CARD_FEE_LABEL, cardChargesFor, type Charges } from "@/lib/helpers/cardFee";

export default function ChargesPreview({
  amount,
  charges,
  currency = "cad",
  choiceNote = "",
}: {
  amount: number;
  charges: Charges;
  currency?: string;
  /** after the two totals, e.g. "They choose on the pay page." */
  choiceNote?: string;
}) {
  const debit = cardChargesFor(amount, "debit", charges);
  const credit = cardChargesFor(amount, "credit", charges);
  const m = (n: number) => `$${n.toFixed(2)} ${currency.toUpperCase()}`;
  const gstText = charges.gst ? ` (amount + GST ${m(debit.gst)})` : " (no GST)";

  return (
    <p className="text-sand/50 text-xs font-body -mt-2 mb-3">
      {charges.cardFee ? (
        <>
          Customer pays by debit card <span className="text-sand">{m(debit.total)}</span>
          {gstText} or by credit card <span className="text-sand">{m(credit.total)}</span> (+ {CARD_FEE_LABEL.toLowerCase()}{" "}
          {m(credit.processingFee)}
          {charges.gst ? " and GST on it" : ""}).{choiceNote ? ` ${choiceNote}` : ""}
        </>
      ) : (
        <>
          Customer pays <span className="text-sand">{m(debit.total)}</span>
          {gstText} with any card, no card fee.
        </>
      )}
    </p>
  );
}
