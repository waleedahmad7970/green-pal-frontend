// Builds and downloads an invoice PDF with the full details (same look as the inquiry PDF).
import { formatMoney, invoiceDetails } from "./invoiceDetails";

const GREEN: [number, number, number] = [2, 214, 131];
const INK: [number, number, number] = [18, 18, 18];
const MUTED: [number, number, number] = [110, 110, 110];
const LINE: [number, number, number] = [225, 225, 222];

export async function downloadInvoicePdf(inv: any) {
  // Loaded on demand so the PDF library is not part of the page bundle
  const { jsPDF } = await import("jspdf");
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
    doc.text("Greenpal Canada · thegreenpal.ca · info@thegreenpal.ca · 780-719-5725", M, H - 42);
    doc.text(`Generated ${new Date().toLocaleString()}`, W - M, H - 42, { align: "right" });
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
  doc.text(`Invoice #${d.invoiceNumber}`, W - M, 68, { align: "right" });
  doc.setFillColor(...GREEN);
  doc.rect(0, 90, W, 4, "F");
  y = 130;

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
    doc.text(doc.splitTextToSize(l, W / 2 - M - 10), M, y);
    y += 14;
  }
  const leftEnd = y;

  y = top;
  const facts: [string, string][] = [
    ["Invoice #", d.invoiceNumber],
    ["Order #", d.orderNumber],
    ["Type", d.orderType],
    ["Issued", d.issued],
    ["Due", d.due],
    ["Paid on", d.paidOn],
    ["Status", d.status.charAt(0).toUpperCase() + d.status.slice(1)],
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
  if (d.gst > 0) totalRow("GST (5%)", formatMoney(d.gst));
  doc.setDrawColor(...GREEN);
  doc.setLineWidth(1.5);
  doc.line(colUnit - 80, y - 8, colTotal - 10, y - 8);
  y += 6;
  totalRow("Total (CAD)", formatMoney(d.total), true);

  // Payment
  if (d.payment) {
    room(70);
    y += 14;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...INK);
    doc.text("PAYMENT", M, y);
    doc.setDrawColor(...GREEN);
    doc.setLineWidth(1.5);
    doc.line(M, y + 6, M + 28, y + 6);
    y += 24;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`${d.payment.method} · paid on ${d.paidOn}`, M, y);
    y += 15;
    if (d.payment.receiptUrl) {
      doc.setTextColor(...GREEN);
      doc.textWithLink("View the Stripe payment receipt", M, y, { url: d.payment.receiptUrl });
    }
  }

  footer();
  const who = d.customer.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "customer";
  doc.save(`invoice-${d.invoiceNumber}-${who}.pdf`);
}
