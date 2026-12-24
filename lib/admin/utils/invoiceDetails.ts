// Turns an invoice (as the Admin invoices list returns it) into everything the invoice view and the
// invoice PDF show. Both use this, so they always show the same numbers.
//   - Itemised invoices (made in Admin, or from a payment link) carry their own lines and totals.
//   - Older invoices use their order's items (online shop) or one line for the amount.

export interface InvoiceLine {
  description: string;
  detail?: string; // e.g. "Model: Pulse 8 Duo · Black"
  quantity: number;
  unitPrice: number;
  total: number;
}

/** What Admin > Invoices > Invoice settings holds (printed on every invoice) */
export interface InvoiceSettings {
  businessName: string;
  address: string;
  email: string;
  phone: string;
  website: string;
  gstNumber: string;
  numberPrefix: string;
  defaultDueDays: number;
  notes: string;
  terms: string;
}

export const DEFAULT_INVOICE_SETTINGS: InvoiceSettings = {
  businessName: "Greenpal Canada",
  address: "",
  email: "info@thegreenpal.ca",
  phone: "780-719-5725",
  website: "thegreenpal.ca",
  gstNumber: "",
  numberPrefix: "GP",
  defaultDueDays: 14,
  notes: "Thank you for choosing Greenpal.",
  terms: "Payment is due by the due date. Pay securely online with the Pay now link.",
};

export interface InvoiceDetails {
  invoiceNumber: string; // GP-2026-0007, or the last 6 characters of older invoices
  orderNumber: string; // last 8 characters, as in the order emails
  status: string;
  issued: string;
  due: string;
  paidOn: string;
  orderType: string;
  customer: { name: string; email: string; phone: string; address: string[] };
  lines: InvoiceLine[];
  subtotal: number;
  delivery: number;
  processingFee: number; // 2% card processing fee (0 when none was charged)
  gst: number;
  total: number;
  notes: string;
  payLink: string; // Pay now link while the invoice can still be paid
  payment: { method: string; receiptUrl: string } | null;
}

const ORDER_TYPES: Record<string, string> = {
  product: "Online shop order",
  tier: "Investment package",
  plan: "Plan",
};
const SOURCES: Record<string, string> = {
  invoice: "Invoice",
  payment_link: "Payment link",
  manual: "Manual invoice",
};

const round = (n: number) => Math.round(n * 100) / 100;

export const formatMoney = (n: number) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(n || 0);

export const formatDate = (value?: string | Date | null) => {
  if (!value) return "—";
  // Plain dates (YYYY-MM-DD) are read as that day everywhere, not shifted by the time zone
  const d = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T12:00:00`) : new Date(value);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString("en-CA", { year: "numeric", month: "short", day: "numeric" });
};

const capital = (s: string) => s.replace(/^\w/, (c) => c.toUpperCase());

export function invoiceDetails(inv: any): InvoiceDetails {
  const order = inv?.order && typeof inv.order === "object" ? inv.order : null;
  const user = inv?.user && typeof inv.user === "object" ? inv.user : null;
  const itemised = Array.isArray(inv?.items) && inv.items.length > 0;

  const delivery = Number(itemised ? inv.delivery : order?.shippingFee) || 0;
  const processingFee = Number(itemised ? inv.processingFee : order?.processingFee) || 0;
  const gst = Number(itemised ? inv.gst : order?.gst) || 0;
  const total = Number(itemised ? inv.amount : order?.total ?? inv?.amount) || 0;

  const lines: InvoiceLine[] = [];
  if (itemised) {
    for (const i of inv.items) {
      lines.push({
        description: i.description,
        detail: i.detail || undefined,
        quantity: Number(i.quantity) || 1,
        unitPrice: Number(i.unitPrice) || 0,
        total: Number(i.total) || 0,
      });
    }
  } else if (order && Array.isArray(order.items) && order.items.length > 0) {
    // Online shop orders: every product, plus its installation when bought
    for (const i of order.items) {
      const qty = Number(i.quantity) || 1;
      const unit = Number(i.unitPrice) || 0;
      lines.push({
        description: i.name || i.model || "Product",
        detail: [i.model && i.model !== i.name ? `Model: ${i.model}` : "", i.color].filter(Boolean).join(" · ") || undefined,
        quantity: qty,
        unitPrice: unit,
        total: round(unit * qty),
      });
      if (Number(i.installationTotal) > 0) {
        const installQty = i.installationPriceType === "per_order" ? 1 : qty;
        lines.push({
          description: `Installation - ${i.model || i.name || "product"}`,
          quantity: installQty,
          unitPrice: Number(i.installationPrice) || round(i.installationTotal / installQty),
          total: Number(i.installationTotal),
        });
      }
    }
  } else {
    // Older orders, plans, investment packages and manual invoices: one line for the amount
    const qty = Number(order?.quantity) || 1;
    const lineTotal = round(total - delivery - processingFee - gst);
    lines.push({
      description: order?.item || "Invoice amount",
      quantity: qty,
      unitPrice: round(lineTotal / qty),
      total: lineTotal,
    });
  }

  // Address: typed on the invoice, or the delivery address of an online order
  const ship = order?.shipping;
  const a = ship?.address || {};
  const address = inv?.customerAddress
    ? String(inv.customerAddress).split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
    : ([
        ship?.name && ship.name !== (order?.customerName || inv?.customerName) ? ship.name : "",
        ...(a.line1 ? String(a.line1).split(/\r?\n/) : []),
        a.line2,
        [a.city, a.state, a.postal_code].filter(Boolean).join(", "),
        a.country === "CA" ? "Canada" : a.country,
      ].filter(Boolean) as string[]);

  const pd = inv?.paymentDetails?.stripeSessionId ? inv.paymentDetails : order?.paymentDetails;
  const card = pd?.last4 ? `${capital(pd.cardBrand || "Card")} ending ${pd.last4}` : "";
  const id = String(inv?._id || inv?.id || "");
  const orderId = String(order?._id || inv?.order || "");
  const paid = inv?.status === "paid" || !!order?.isPaid;

  return {
    invoiceNumber: inv?.number || id.slice(-6).toUpperCase(),
    orderNumber: orderId && orderId !== "[object Object]" ? orderId.slice(-8).toUpperCase() : "—",
    status: inv?.status || "—",
    issued: formatDate(inv?.issuedAt || inv?.createdAt),
    due: formatDate(inv?.dueAt),
    paidOn: paid ? formatDate(inv?.paidAt || order?.paidAt || order?.createdAt) : "—",
    orderType: SOURCES[inv?.source] || (order ? ORDER_TYPES[order.orderType] || "Order" : "Manual invoice"),
    customer: {
      name: inv?.customerName || order?.customerName || user?.name || "—",
      email: inv?.customerEmail || order?.customerEmail || user?.email || "—",
      phone: inv?.customerPhone || ship?.phone || "",
      address,
    },
    lines,
    subtotal: itemised ? Number(inv.subtotal) || round(lines.reduce((s, l) => s + l.total, 0)) : round(lines.reduce((s, l) => s + l.total, 0)),
    delivery,
    processingFee,
    gst,
    total,
    notes: inv?.notes || "",
    payLink: inv?.payLink || "",
    payment:
      pd?.stripeSessionId || card
        ? { method: card || (pd?.paymentMethod ? `Paid by ${pd.paymentMethod}` : "Paid online (Stripe)"), receiptUrl: pd?.receiptUrl || "" }
        : null,
  };
}
