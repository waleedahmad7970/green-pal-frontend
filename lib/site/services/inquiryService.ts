import apiClient from "@/lib/apiClient";

export interface Inquiry {
  _id: string;
  user: any;
  product: any;
  planTier?: any;
  productName: string;
  message: string;
  status: 'pending' | 'meeting_scheduled' | 'link_sent' | 'completed' | 'cancelled';
  customPrice?: number;
  stripeSessionId?: string;
  checkoutUrl?: string; // pay by credit card (+ 2% card processing fee)
  debitCheckoutUrl?: string; // pay by debit card (no fee); missing on older links; same as checkoutUrl when the card fee is off
  applyGst?: boolean; // false: the link was sent without GST (Admin > Tax & fee settings)
  applyCardFee?: boolean; // false: one link for every card, no fee
  createdAt: string;
}

/** guest: name, email and phone typed in by a visitor who is not logged in */
export async function createInquiry(
  productId: string,
  message: string,
  guest?: { name?: string; email?: string; phone?: string },
) {
  const response = await apiClient.post("/inquiries", { productId, message, ...(guest || {}) });
  const body = response?.data || response;
  return body?.data || body;
}

export async function fetchMyInquiries() {
  const response = await apiClient.get("/inquiries/me");
  const body = response?.data || response;
  const target = body?.data || body;
  return Array.isArray(target) ? target : [];
}
