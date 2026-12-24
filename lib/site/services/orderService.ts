import apiClient from "@/lib/apiClient";

export interface MyOrder {
  _id: string;
  orderType: "plan" | "product" | "tier";
  item: string;
  items?: {
    model?: string;
    name?: string;
    unitPrice?: number;
    quantity?: number;
    installationPriceType?: string;
    installationTotal?: number;
    color?: string;
  }[];
  quantity: number;
  shippingFee?: number;
  processingFee?: number; // 2% card processing fee paid (0 or missing on older orders)
  gst?: number; // GST paid (0 or missing on older orders)
  total: number;
  status: "pending" | "processing" | "completed" | "cancelled";
  isPaid: boolean;
  paidAt?: string;
  createdAt: string;
  shipping?: { name?: string; phone?: string; address?: any };
  paymentDetails?: { cardBrand?: string; last4?: string; receiptUrl?: string };
}

export async function fetchMyOrders(): Promise<MyOrder[]> {
  const response: any = await apiClient.get("/orders/me");
  const body = response?.data || response;
  const target = body?.data || body;
  return Array.isArray(target) ? target : [];
}
