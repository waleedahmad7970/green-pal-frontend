// lib/admin/services/invoices.ts
import apiClient from "@/lib/apiClient";

export async function listInvoices() {
  const response = await apiClient.get("/invoices");
  const body = response?.data || response;
  const target = body?.data || body;
  return Array.isArray(target) ? target : [];
}

export async function createInvoice(data: any) {
  const response = await apiClient.post("/invoices", data);
  const body = response?.data || response;
  return body?.data || body;
}

export async function updateInvoice(id: string, data: any) {
  const response = await apiClient.put(`/invoices/${id}`, data);
  const body = response?.data || response;
  return body?.data || body;
}
// ---------- Invoices made in Admin and sent before payment ----------

export interface InvoiceLineInput {
  productId?: string; // a product: its name and price are used unless typed in
  description?: string;
  detail?: string;
  quantity: number;
  unitPrice?: number | ""; // leave empty to use the product's price
}

export interface InvoiceDraftInput {
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  customerAddress?: string;
  items: InvoiceLineInput[];
  delivery?: number | ""; // empty = $50 per station ($10 Swag-only)
  dueAt?: string; // YYYY-MM-DD
  notes?: string;
  applyGst?: boolean; // 5% GST on this invoice (new invoices start from Admin > Settings > Tax & fee settings)
  applyCardFee?: boolean; // 2% fee when paid by credit card online; off = every card, no fee
}

const unwrap = (response: any) => {
  const body = response?.data || response;
  return body?.data || body;
};

export async function createInvoiceDraft(data: InvoiceDraftInput) {
  return unwrap(await apiClient.post("/invoices/drafts", data));
}

export async function updateInvoiceDraft(id: string, data: InvoiceDraftInput) {
  return unwrap(await apiClient.put(`/invoices/${id}/draft`, data));
}

/** Emails the invoice (PDF attached) with its Pay now link; also used to resend.
 *  The server's message ("Invoice sent", or "will be retried") shows as a toast by itself. */
export async function sendInvoice(id: string, pdfBase64: string) {
  return unwrap(await apiClient.post(`/invoices/${id}/send`, { pdfBase64 }));
}

export async function cancelInvoice(id: string) {
  return unwrap(await apiClient.patch(`/invoices/${id}/cancel`));
}

export async function getInvoiceSettings() {
  return unwrap(await apiClient.get("/invoices/settings"));
}

export async function saveInvoiceSettings(data: any) {
  return unwrap(await apiClient.put("/invoices/settings", data));
}
