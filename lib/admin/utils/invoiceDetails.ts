// Turns an invoice (with its order, as the Admin invoices list returns it) into everything
// the invoice view and the invoice PDF show. Both use this, so they always show the same numbers.

export interface InvoiceLine {
  description: string;
  detail?: string; // e.g. "Model: Pulse 8 Duo · Black"
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface InvoiceDetails {
  invoiceNumber: string; // last 6 characters, as in the invoices table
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
  gst: number;
  total: number;
  payment: { method: string; receiptUrl: string } | null;
}

const ORDER_TYPES: Record<string, string> = {
  product: "Online shop order",
  tier: "Investment package",
  plan: "Plan",
};

const round = (n: number) => Math.round(n * 100) / 100;

export const formatMoney = (n: number) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(n || 0);

export const formatDate = (value?: string | Date | null) => {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString("en-CA", { year: "numeric", month: "short", day: "numeric" });
};

export function invoiceDetails(inv: any): InvoiceDetails {
  const order = inv?.order && typeof inv.order === "object" ? inv.order : null;
  const user = inv?.user && typeof inv.user === "object" ? inv.user : null;
  const delivery = Number(order?.shippingFee) || 0;
  const gst = Number(order?.gst) || 0;
  const total = Number(order?.total ?? inv?.amount) || 0;

  const lines: InvoiceLine[] = [];
  if (order && Array.isArray(order.items) && order.items.length > 0) {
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
    const lineTotal = round(total - delivery - gst);
    lines.push({
      description: order?.item || "Invoice amount",
      quantity: qty,
      unitPrice: round(lineTotal / qty),
      total: lineTotal,
    });
  }

  const ship = order?.shipping;
  const a = ship?.address || {};
  const address = [
    ship?.name && ship.name !== (order?.customerName || inv?.customerName) ? ship.name : "",
    a.line1,
    a.line2,
    [a.city, a.state, a.postal_code].filter(Boolean).join(", "),
    a.country === "CA" ? "Canada" : a.country,
  ].filter(Boolean) as string[];

  const pd = order?.paymentDetails;
  const card = pd?.last4 ? `${(pd.cardBrand || "Card").replace(/^\w/, (c: string) => c.toUpperCase())} ending ${pd.last4}` : "";
  const id = String(inv?._id || inv?.id || "");
  const orderId = String(order?._id || "");

  return {
    invoiceNumber: id.slice(-6).toUpperCase(),
    orderNumber: orderId ? orderId.slice(-8).toUpperCase() : "—",
    status: inv?.status || "—",
    issued: formatDate(inv?.issuedAt || inv?.createdAt),
    due: formatDate(inv?.dueAt),
    paidOn: order?.isPaid ? formatDate(order.paidAt || order.createdAt) : "—",
    orderType: order ? ORDER_TYPES[order.orderType] || "Order" : "Manual invoice",
    customer: {
      name: order?.customerName || inv?.customerName || user?.name || "—",
      email: order?.customerEmail || user?.email || "—",
      phone: ship?.phone || "",
      address,
    },
    lines,
    subtotal: round(lines.reduce((s, l) => s + l.total, 0)),
    delivery,
    gst,
    total,
    payment: pd?.stripeSessionId || card
      ? { method: card || (pd?.paymentMethod ? `Paid by ${pd.paymentMethod}` : "Paid online (Stripe)"), receiptUrl: pd?.receiptUrl || "" }
      : null,
  };
}
