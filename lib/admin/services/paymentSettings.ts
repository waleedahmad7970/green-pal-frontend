// Admin > Settings > Tax & fee settings (GET: any admin, the invoice and payment link forms start
// from these; PUT: Super Admin only)
import apiClient from "@/lib/apiClient";
import { withDefaults, type ChargesByType } from "@/lib/site/services/paymentSettings";

const normalise = (res: any): ChargesByType => withDefaults(res?.charges || res?.data?.charges);

export async function getPaymentCharges(): Promise<ChargesByType> {
  return normalise(await apiClient.get("/admin/payment-settings"));
}

export async function savePaymentCharges(charges: ChargesByType): Promise<ChargesByType> {
  return normalise(await apiClient.put("/admin/payment-settings", { charges }));
}

