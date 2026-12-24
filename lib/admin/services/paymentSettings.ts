// Admin > Settings > Tax & fee settings (GET: any admin, the invoice and payment link forms start
// from these; PUT: Super Admin only)
import apiClient from "@/lib/apiClient";
import { withDefaults, type ChargesByType, type PaymentType } from "@/lib/site/services/paymentSettings";

const normalise = (res: any): ChargesByType => withDefaults(res?.charges || res?.data?.charges);

export async function getPaymentCharges(): Promise<ChargesByType> {
  return normalise(await apiClient.get("/admin/payment-settings"));
}

export async function savePaymentCharges(charges: ChargesByType): Promise<ChargesByType> {
  return normalise(await apiClient.put("/admin/payment-settings", { charges }));
}

export interface ChargesChange {
  _id: string;
  createdAt: string;
  changedBy?: { name?: string; email?: string } | null;
  changes: { paymentType: PaymentType; charge: "gst" | "cardFee"; from: boolean; to: boolean }[];
}

/** Who changed which switch, newest first (Super Admin only) */
export async function getPaymentChargesHistory(): Promise<ChargesChange[]> {
  const res: any = await apiClient.get("/admin/payment-settings/history");
  const list = Array.isArray(res) ? res : res?.data;
  return Array.isArray(list) ? list : [];
}

