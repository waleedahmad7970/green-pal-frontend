import apiClient from "@/lib/apiClient";

export interface CustomPaymentLink {
  _id: string;
  url: string;
  title: string;
  description?: string;
  note?: string;
  amount: number; // the price before the card fee and GST
  processingFee?: number; // 2% card processing fee (0 on links made before the fee)
  gst?: number;
  total?: number; // what the customer pays by credit card
  debitGst?: number;
  debitTotal?: number; // what the customer pays by debit card (no fee; 0 on links made before the card choice)
  applyGst?: boolean; // 5% GST on this link
  applyCardFee?: boolean; // false: no debit/credit choice, every card, no fee
  currency: string;
  customerName?: string;
  customerEmail?: string;
  reusable: boolean;
  status: "active" | "paid" | "cancelled";
  paidCount: number;
  createdAt: string;
  /** The admin who created the link (null for very old links or a deleted admin account) */
  createdBy?: { _id: string; name?: string; email?: string } | null;
}

export interface NewPaymentLink {
  title: string;
  amount: number;
  currency: "cad" | "usd";
  description?: string;
  note?: string;
  customerName?: string;
  customerEmail?: string;
  reusable: boolean;
  applyGst?: boolean; // left out: Admin > Settings > Tax & fee settings decides
  applyCardFee?: boolean;
}

const unwrap = (response: any) => {
  const body = response?.data || response;
  return body?.data || body;
};

export async function fetchPaymentLinks(): Promise<CustomPaymentLink[]> {
  const data = unwrap(await apiClient.get("/admin/payment-links"));
  return Array.isArray(data) ? data : [];
}

export async function createPaymentLink(payload: NewPaymentLink): Promise<CustomPaymentLink> {
  return unwrap(await apiClient.post("/admin/payment-links", payload));
}

export async function cancelPaymentLink(id: string): Promise<CustomPaymentLink> {
  return unwrap(await apiClient.patch(`/admin/payment-links/${id}/cancel`));
}
