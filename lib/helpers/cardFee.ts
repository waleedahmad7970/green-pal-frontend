// The 2% card processing fee and 5% GST on Stripe payments, for previews.
// Same rules as the server (greenpal-backend/src/services/cardCharges.js): GST on the amount;
// credit cards also pay 2% of the amount and GST on that fee; debit cards pay no fee.
// Each part is rounded to the cent (half a cent up). The server decides the real amount;
// this only shows it before the customer pays.
export const CARD_FEE_PERCENT = 2;
export const CARD_FEE_LABEL = `Card processing fee (${CARD_FEE_PERCENT}%)`;
export type CardType = "credit" | "debit";
/** GST and the card fee can be switched off in Admin (Tax & fee settings, or per invoice / link) */
export type Charges = { gst: boolean; cardFee: boolean };
export const ALL_CHARGES: Charges = { gst: true, cardFee: true };

const halfUp = (cents: number, percent: number) => Math.floor((Math.round(cents) * percent + 50) / 100);

/** One amount in dollars -> what the customer pays by that card type, in dollars */
export function cardChargesFor(amount: number, cardType: CardType = "credit", charges: Charges = ALL_CHARGES) {
  const base = Math.round((Number(amount) || 0) * 100);
  const fee = charges.cardFee && cardType === "credit" ? halfUp(base, CARD_FEE_PERCENT) : 0;
  const gst = charges.gst ? halfUp(base, 5) + (fee > 0 ? halfUp(fee, 5) : 0) : 0;
  return { amount: base / 100, processingFee: fee / 100, gst: gst / 100, total: (base + fee + gst) / 100 };
}
