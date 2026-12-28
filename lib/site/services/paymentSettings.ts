// Admin > Tax & fee settings, as customer pages see them: which payment types get 5% GST and
// the 2% credit card fee. The server always decides the real amount; pages use this only to
// show or hide the debit/credit choice and the GST line before the customer pays.
import apiClient from "@/lib/apiClient";
import { ALL_CHARGES, type Charges } from "@/lib/helpers/cardFee";

export type PaymentType = "shop" | "invoice" | "paymentLink" | "inquiry" | "tier" | "plan";
export type ChargesByType = Record<PaymentType, Charges>;

export const PAYMENT_TYPES: PaymentType[] = ["shop", "invoice", "paymentLink", "inquiry", "tier", "plan"];

/** Same defaults as the server (models/PaymentSettings.js): everything on, except payment links made in Admin */
export const DEFAULT_CHARGES: Readonly<ChargesByType> = Object.freeze(
  Object.fromEntries(
    PAYMENT_TYPES.map((t) => [t, t === "paymentLink" ? { gst: false, cardFee: false } : { ...ALL_CHARGES }]),
  ) as ChargesByType,
);

/** The saved switches over the defaults */
export const withDefaults = (charges: any): ChargesByType =>
  Object.fromEntries(
    PAYMENT_TYPES.map((t) => [
      t,
      {
        gst: typeof charges?.[t]?.gst === "boolean" ? charges[t].gst : DEFAULT_CHARGES[t].gst,
        cardFee: typeof charges?.[t]?.cardFee === "boolean" ? charges[t].cardFee : DEFAULT_CHARGES[t].cardFee,
      },
    ]),
  ) as ChargesByType;

/** Reads the switches; if they can't be loaded, the defaults are used */
export async function fetchPaymentCharges(): Promise<ChargesByType> {
  try {
    const res: any = await apiClient.get("/payment-settings");
    return withDefaults(res?.charges || res?.data?.charges);
  } catch {
    return withDefaults(null);
  }
}
