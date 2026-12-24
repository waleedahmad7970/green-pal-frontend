// Builds the invoice PDF (same look as the inquiry PDF): download it, or attach it to the invoice email.
// Business details, GST number, notes and terms come from Admin > Invoices > Invoice settings.
import { DEFAULT_INVOICE_SETTINGS, formatMoney, invoiceDetails, type InvoiceSettings } from "./invoiceDetails";

const GREEN: [number, number, number] = [2, 214, 131];
const INK: [number, number, number] = [18, 18, 18];
const MUTED: [number, number, number] = [110, 110, 110];
const LINE: [number, number, number] = [225, 225, 222];

async function buildInvoicePdf(inv: any, settings?: Partial<InvoiceSettings> | null) {
  // Loaded on demand so the PDF library is not part of the page bundle
  const { jsPDF } = await import("jspdf");
  const s: InvoiceSettings = { ...DEFAULT_INVOICE_SETTINGS, ...(settings || {}) };
  const d = invoiceDetails(inv);

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 48;
  let y = 0;

  const footer = () => {
    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(0.5);
    doc.line(M, H - 60, W - M, H - 60);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text([s.businessName, s.website, s.email, s.phone].filter(Boolean).join(" · "), M, H - 42);
    doc.text(`Invoice ${d.invoiceNumber}`, W - M, H - 42, { align: "right" });
  };
  // Starts a new page when the next block would run into the footer
  const room = (needed: number) => {
    if (y + needed <= H - 80) return;
    footer();
    doc.addPage();
    y = 60;
  };

  // Header band
  doc.setFillColor(...INK);
  doc.rect(0, 0, W, 90, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("Greenpal", M, 50);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...GREEN);
  doc.text("STAY CHARGED. KEEP MOVING.", M, 68);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("INVOICE", W - M, 50, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(190, 190, 190);
  doc.text(d.invoiceNumber, W - M, 68, { align: "right" });
  doc.setFillColor(...GREEN);
  doc.rect(0, 90, W, 4, "F");
  y = 122;

  // From (our business) on the left, status stamp on the right
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...INK);
  doc.text(s.businessName, M, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  let fy = y + 13;
  for (const l of [...s.address.split(/\r?\n/), [s.email, s.phone].filter(Boolean).join(" · "), s.website].map((x) => x.trim()).filter(Boolean)) {
    doc.text(l, M, fy);
    fy += 12;
  }
  if (s.gstNumber) {
    doc.setTextColor(...INK);
    doc.text(`GST/HST No. ${s.gstNumber}`, M, fy);
    fy += 12;
  }
  const stamp = d.status === "paid" ? "PAID" : d.status === "cancelled" ? "CANCELLED" : d.status === "overdue" ? "OVERDUE" : d.status === "draft" ? "DRAFT" : "DUE";
  // Solid badge with white text: dark green paid, red overdue/cancelled, near-black due/draft
  const stampColor: [number, number, number] =
    stamp === "PAID" ? [3, 150, 92] : stamp === "OVERDUE" || stamp === "CANCELLED" ? [210, 50, 50] : INK;
  doc.setFillColor(...stampColor);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  const sw = doc.getTextWidth(stamp) + 22;
  doc.roundedRect(W - M - sw, y - 12, sw, 20, 4, 4, "F");
  doc.text(stamp, W - M - sw / 2, y + 1.5, { align: "center" });
  y = Math.max(fy, y + 24) + 18;

  // Bill to (left) and invoice facts (right)
  const top = y;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text("BILL TO", M, y);
  y += 16;
  doc.setFontSize(12);
  doc.setTextColor(...INK);
  doc.text(d.customer.name, M, y);
  y += 15;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  for (const l of [d.customer.email, d.customer.phone, ...d.customer.address].filter((v) => v && v !== "—")) {
    const wrapped = doc.splitTextToSize(l, W / 2 - M - 10);
    doc.text(wrapped, M, y);
    y += 14 * wrapped.length;
  }
  const leftEnd = y;

  y = top;
  const facts: [string, string][] = [
    ["Invoice #", d.invoiceNumber],
    ...(d.orderNumber !== "—" ? ([["Order #", d.orderNumber]] as [string, string][]) : []),
    ["Type", d.orderType],
    ["Issued", d.issued],
    ["Due", d.due],
    ...(d.paidOn !== "—" ? ([["Paid on", d.paidOn]] as [string, string][]) : []),
  ];
  for (const [k, v] of facts) {
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    doc.text(k.toUpperCase(), W / 2 + 40, y);
    doc.setFontSize(10);
    doc.setTextColor(...INK);
    doc.text(v || "—", W - M, y, { align: "right" });
    y += 16;
  }
  y = Math.max(leftEnd, y) + 20;

  // Items table
  const colQty = W - M - 200;
  const colUnit = W - M - 100;
  const colTotal = W - M;
  const header = () => {
    doc.setFillColor(245, 245, 242);
    doc.rect(M, y - 14, W - M * 2, 24, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    doc.text("DESCRIPTION", M + 10, y);
    doc.text("QTY", colQty, y, { align: "right" });
    doc.text("UNIT PRICE", colUnit, y, { align: "right" });
    doc.text("AMOUNT", colTotal - 10, y, { align: "right" });
    y += 26;
  };
  header();
  for (const l of d.lines) {
    const desc = doc.splitTextToSize(l.description, colQty - M - 60);
    const height = desc.length * 13 + (l.detail ? 13 : 0) + 12;
    if (y + height > H - 80) {
      room(height + 40);
      header();
    }
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(...INK);
    doc.text(desc, M + 10, y);
    doc.text(String(l.quantity), colQty, y, { align: "right" });
    doc.text(formatMoney(l.unitPrice), colUnit, y, { align: "right" });
    doc.text(formatMoney(l.total), colTotal - 10, y, { align: "right" });
    let next = y + desc.length * 13;
    if (l.detail) {
      doc.setFontSize(8.5);
      doc.setTextColor(...MUTED);
      doc.text(l.detail, M + 10, next);
      next += 13;
    }
    y = next;
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.5);
    doc.line(M, y - 4, W - M, y - 4);
    y += 12;
  }

  // Totals
  room(130);
  y += 6;
  const totalRow = (label: string, value: string, strong = false) => {
    doc.setFont("helvetica", strong ? "bold" : "normal");
    doc.setFontSize(strong ? 12 : 10);
    doc.setTextColor(...(strong ? INK : MUTED));
    doc.text(label, colUnit, y, { align: "right" });
    doc.setTextColor(...INK);
    doc.text(value, colTotal - 10, y, { align: "right" });
    y += strong ? 20 : 16;
  };
  totalRow("Subtotal", formatMoney(d.subtotal));
  if (d.delivery > 0) totalRow("Delivery", formatMoney(d.delivery));
  if (d.processingFee > 0) totalRow("Card processing fee (2%)", formatMoney(d.processingFee));
  if (d.gst > 0) totalRow("GST (5%)", formatMoney(d.gst));
  doc.setDrawColor(...GREEN);
  doc.setLineWidth(1.5);
  doc.line(colUnit - 80, y - 8, colTotal - 10, y - 8);
  y += 6;
  totalRow(d.status === "paid" ? "Total paid (CAD)" : "Amount due (CAD)", formatMoney(d.total), true);

  const heading = (title: string) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...INK);
    doc.text(title, M, y);
    doc.setDrawColor(...GREEN);
    doc.setLineWidth(1.5);
    doc.line(M, y + 6, M + 28, y + 6);
    y += 24;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
  };

  // How to pay (unpaid) or how it was paid
  if (d.status !== "paid" && d.status !== "cancelled" && d.payLink) {
    // QR code of the Pay now link on the right: the customer can scan the printed or emailed PDF
    const QR = 92;
    let qr = "";
    try {
      const QRCode = (await import("qrcode")).default;
      qr = await QRCode.toDataURL(d.payLink, { width: 400, margin: 1, errorCorrectionLevel: "M", color: { dark: "#04231A", light: "#FFFFFF" } });
    } catch {
      qr = ""; // no QR: the link below still works
    }
    room(qr ? QR + 40 : 86);
    y += 14;
    const top = y - 12;
    heading("PAY ONLINE");
    doc.setTextColor(...INK);
    doc.text(`Pay securely by card before ${d.due}:`, M, y);
    y += 15;
    doc.setTextColor(...GREEN);
    doc.textWithLink(d.payLink, M, y, { url: d.payLink });
    y += 15;
    doc.setTextColor(...MUTED);
    doc.setFontSize(9);
    doc.text(
      inv.applyCardFee === false
        ? "Debit and credit cards accepted, no card fee."
        : `Debit card: no fee. Credit card: + 2% card processing fee${inv.applyGst === false ? "" : ", plus GST on the fee"}.`,
      M,
      y,
    );
    if (qr) {
      const x = W - M - QR;
      // "FAST" = compressed: without it the QR alone makes the PDF ~640 KB, too big to attach to the email
      doc.addImage(qr, "PNG", x, top, QR, QR, undefined, "FAST");
      doc.link(x, top, QR, QR, { url: d.payLink });
      doc.setTextColor(...INK);
      doc.setFont("helvetica", "bold");
      doc.text("Scan to pay", x + QR / 2, top + QR + 11, { align: "center" });
      doc.setFont("helvetica", "normal");
      y = Math.max(y, top + QR + 14);
    }
    doc.setFontSize(10);
    y += 6;
  } else if (d.payment) {
    room(70);
    y += 14;
    heading("PAYMENT");
    doc.setTextColor(...INK);
    doc.text(`${d.payment.method} · paid on ${d.paidOn}`, M, y);
    y += 15;
    if (d.payment.receiptUrl) {
      doc.setTextColor(...GREEN);
      doc.textWithLink("View the Stripe payment receipt", M, y, { url: d.payment.receiptUrl });
    }
    y += 6;
  }

  // Note on this invoice, then the general notes and terms from the settings
  for (const [title, text] of [["NOTE", d.notes], ["NOTES", d.notes ? "" : s.notes], ["TERMS", s.terms]] as [string, string][]) {
    if (!text) continue;
    const wrapped = doc.splitTextToSize(text, W - M * 2);
    room(wrapped.length * 13 + 50);
    y += 14;
    heading(title);
    doc.setTextColor(...MUTED);
    doc.text(wrapped, M, y);
    y += wrapped.length * 13;
  }

  footer();
  return { doc, d };
}

const fileName = (d: ReturnType<typeof invoiceDetails>) => {
  const who = d.customer.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "customer";
  return `invoice-${d.invoiceNumber}-${who}.pdf`;
};

/** Saves the invoice PDF to the computer */
export async function downloadInvoicePdf(inv: any, settings?: Partial<InvoiceSettings> | null) {
  const { doc, d } = await buildInvoicePdf(inv, settings);
  doc.save(fileName(d));
}

/** The invoice PDF as base64 (to attach to the invoice email) */
export async function invoicePdfBase64(inv: any, settings?: Partial<InvoiceSettings> | null) {
  const { doc } = await buildInvoicePdf(inv, settings);
  return String(doc.output("datauristring")).split(",")[1] || "";
}
