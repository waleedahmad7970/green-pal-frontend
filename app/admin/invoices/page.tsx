"use client";

import { useTableSort, SortTh, type SortAccessors } from "@/components/admin/sort";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useInvoiceStore } from "@/lib/admin/slices/useInvoiceStore";
import { AdminModal, PageHeader, StatusBadge } from "@/components/admin/ui";
import InvoiceForm from "@/components/admin/InvoiceForm";
import InvoiceSettingsForm from "@/components/admin/InvoiceSettingsForm";
import SharePayLink from "@/components/admin/SharePayLink";
import { formatDate, formatMoney, invoiceDetails, type InvoiceSettings } from "@/lib/admin/utils/invoiceDetails";
import { downloadInvoicePdf, invoicePdfBase64 } from "@/lib/admin/utils/invoicePdf";
import {
  cancelInvoice,
  createInvoiceDraft,
  getInvoiceSettings,
  saveInvoiceSettings,
  sendInvoice,
  updateInvoice,
  updateInvoiceDraft,
  type InvoiceDraftInput,
} from "@/lib/admin/services/invoices";
import { fetchProducts } from "@/lib/admin/services/productService";
import { getPaymentCharges } from "@/lib/admin/services/paymentSettings";
import { ALL_CHARGES, type Charges } from "@/lib/helpers/cardFee";

const invoiceSort: SortAccessors<any> = {
  id: (i) => i.number || (i._id || i.id || "").slice(-6),
  customer: (i) => i?.customerName,
  amount: (i) => i?.amount || 0,
  issued: (i) => (i?.issuedAt ? new Date(i.issuedAt).getTime() : null),
  due: (i) => (i?.dueAt ? new Date(i.dueAt).getTime() : null),
  status: (i) => i?.status,
};

const iconBtn =
  "w-9 h-9 rounded-lg border border-sand/15 text-sand/70 hover:text-signal hover:border-signal transition-colors flex items-center justify-center";
const textBtn = "text-xs hover:underline whitespace-nowrap";

const OPEN = ["sent", "overdue", "pending"];

// "$1,785.00 by debit · $1,820.70 by credit": credit adds the 2% card fee (on items + delivery,
// half a cent up) and 5% GST on that fee, the same rules as the server.
// Card fee off for this invoice: one amount for every card.
const payAmountText = (inv: any) => {
  const debit = Math.round((Number(inv.amount) || 0) * 100);
  if (inv.applyCardFee === false) return formatMoney(debit / 100);
  const base = Math.round(((Number(inv.subtotal) || 0) + (Number(inv.delivery) || 0)) * 100);
  const fee = Math.floor((base * 2 + 50) / 100);
  const credit = debit + fee + (fee > 0 && inv.applyGst !== false ? Math.floor((fee * 5 + 50) / 100) : 0);
  return `${formatMoney(debit / 100)} by debit · ${formatMoney(credit / 100)} by credit`;
};
// Invoice dates are Greenpal's calendar day (Alberta), the same as on the server
const albertaDay = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Edmonton" }).format(d);
const today = () => albertaDay(new Date());
const daysFromToday = (n: number) => albertaDay(new Date(Date.now() + (Number(n) || 0) * 86400000));
// The PDF that goes with the email says "due", not "draft"
const asSent = (inv: any) => (inv.status === "draft" ? { ...inv, status: "sent", issuedAt: today() } : inv);
const PDF_LIMIT = 90_000; // a bigger PDF is left out of the email (the email still has every detail and the Pay now button)

// Full details of one invoice, shown in a popup (same numbers as the PDF)
function InvoiceView({ invoice, settings }: { invoice: any; settings: InvoiceSettings | null }) {
  const d = invoiceDetails(invoice);
  const label = "text-[10px] uppercase tracking-wider text-sand/40";
  return (
    <div className="font-body text-sm text-sand/80 space-y-5">
      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
        <div><p className={label}>Invoice #</p><p className="font-mono text-sand">{d.invoiceNumber}</p></div>
        <div><p className={label}>Order #</p><p className="font-mono text-sand">{d.orderNumber}</p></div>
        <div><p className={label}>Type</p><p>{d.orderType}</p></div>
        <div><p className={label}>Status</p><StatusBadge status={d.status} /></div>
        <div><p className={label}>Issued</p><p>{d.issued}</p></div>
        <div><p className={label}>Due</p><p>{d.due}</p></div>
        <div><p className={label}>Paid on</p><p>{d.paidOn}</p></div>
        {invoice.createdBy?.name && <div><p className={label}>Created by</p><p>{invoice.createdBy.name}</p></div>}
      </div>

      <div>
        <p className={label}>Bill to</p>
        <p className="text-sand font-semibold mt-1">{d.customer.name}</p>
        {d.customer.email !== "—" && <p>{d.customer.email}</p>}
        {d.customer.phone && <p>{d.customer.phone}</p>}
        {d.customer.address.map((l) => (
          <p key={l} className="text-sand/60">{l}</p>
        ))}
      </div>

      <div>
        <p className={label}>Items</p>
        <ul className="mt-2 divide-y divide-sand/10 border-y border-sand/10">
          {d.lines.map((l, idx) => (
            <li key={idx} className="py-2.5 flex justify-between gap-4">
              <div>
                <p className="text-sand">{l.description}</p>
                {l.detail && <p className="text-xs text-sand/40">{l.detail}</p>}
                <p className="text-xs text-sand/50">
                  {l.quantity} × {formatMoney(l.unitPrice)}
                </p>
              </div>
              <p className="shrink-0 text-sand">{formatMoney(l.total)}</p>
            </li>
          ))}
        </ul>
        <div className="mt-3 space-y-1.5">
          <div className="flex justify-between"><span className="text-sand/50">Subtotal</span><span>{formatMoney(d.subtotal)}</span></div>
          {d.delivery > 0 && (
            <div className="flex justify-between"><span className="text-sand/50">Delivery</span><span>{formatMoney(d.delivery)}</span></div>
          )}
          {d.processingFee > 0 && (
            <div className="flex justify-between"><span className="text-sand/50">Card processing fee (2%)</span><span>{formatMoney(d.processingFee)}</span></div>
          )}
          {d.gst > 0 && (
            <div className="flex justify-between"><span className="text-sand/50">GST (5%)</span><span>{formatMoney(d.gst)}</span></div>
          )}
          <div className="flex justify-between border-t border-sand/10 pt-2 mt-2 text-base">
            <span className="font-semibold text-sand">Total (CAD)</span>
            <span className="font-semibold text-signal">{formatMoney(d.total)}</span>
          </div>
        </div>
      </div>

      {d.notes && (
        <div>
          <p className={label}>Note to the customer</p>
          <p className="mt-1 whitespace-pre-line">{d.notes}</p>
        </div>
      )}

      {d.payment ? (
        <div>
          <p className={label}>Payment</p>
          <p className="mt-1">{d.payment.method} · paid on {d.paidOn}</p>
          {d.payment.receiptUrl && (
            <a href={d.payment.receiptUrl} target="_blank" rel="noopener noreferrer" className="text-signal text-xs hover:underline">
              View Stripe receipt
            </a>
          )}
        </div>
      ) : (
        d.payLink && d.status !== "draft" && (
          <div>
            <p className={label}>Pay now link</p>
            <p className="mt-1 text-xs break-all text-sand/60">{d.payLink}</p>
          </div>
        )
      )}

      <button
        type="button"
        onClick={() => downloadInvoicePdf(invoice, settings)}
        className="w-full h-11 rounded-full bg-signal text-ink font-display font-bold hover:opacity-90 transition-opacity"
      >
        Download PDF
      </button>
    </div>
  );
}

export default function AdminInvoicesPage() {
  const { invoices, loading, fetchInvoices } = useInvoiceStore();
  const { sorted: sortedInvoices, sort, toggle } = useTableSort(invoices as any[], invoiceSort);
  const [viewing, setViewing] = useState<any | null>(null);
  const [editing, setEditing] = useState<any | null>(null); // a draft, or {} for a new invoice
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<InvoiceSettings | null>(null);
  const [products, setProducts] = useState<any[]>([]);
  // Admin > Settings > Tax & fee settings for invoices: where a new invoice's checkboxes start
  const [invoiceCharges, setInvoiceCharges] = useState<Charges>(ALL_CHARGES);
  const [busy, setBusy] = useState("");
  const [sharing, setSharing] = useState<any | null>(null); // the invoice whose pay link is being shared

  // The real settings are needed for the PDF and the settings form: never fall back to the defaults
  // silently (an emailed PDF would miss the GST number, and saving the form would wipe saved values)
  const loadSettings = useCallback(() => {
    getInvoiceSettings()
      .then((s) => setSettings(s))
      .catch(() => toast.error("Could not load the invoice settings. Please refresh the page before sending."));
  }, []);

  useEffect(() => {
    fetchInvoices();
    loadSettings();
    getPaymentCharges()
      .then((c) => setInvoiceCharges(c.invoice))
      .catch(() => setInvoiceCharges(ALL_CHARGES));
    fetchProducts()
      .then((list: any[]) => setProducts(Array.isArray(list) ? list.filter((p) => !p.isDeleted) : []))
      .catch(() => setProducts([]));
  }, [fetchInvoices, loadSettings]);

  const total = invoices.reduce((s, i: any) => s + (i.amount || 0), 0);

  const send = async (inv: any) => {
    if (!settings) {
      toast.error("The invoice settings have not loaded yet. Please wait a moment or refresh the page.");
      loadSettings();
      fetchInvoices();
      return;
    }
    setBusy(inv._id);
    try {
      let pdf = await invoicePdfBase64(asSent(inv), settings);
      if (pdf.length > PDF_LIMIT) pdf = "";
      const sentInv = await sendInvoice(inv._id, pdf);
      // ready to share by WhatsApp, QR or email straight away
      if (sentInv?.payLink) setSharing(sentInv);
    } catch (e: unknown) {
      // API errors come as text and were shown as a toast already; a PDF problem was not
      if (typeof e !== "string") toast.error("The invoice could not be sent. It is saved as a draft: try Send again.");
    } finally {
      setBusy("");
      fetchInvoices(); // sent or not, the list must show the invoice (Save & send saved it first)
    }
  };

  const saveDraft = async (data: InvoiceDraftInput, sendNow: boolean) => {
    setBusy("form");
    try {
      const saved = editing?._id ? await updateInvoiceDraft(editing._id, data) : await createInvoiceDraft(data);
      setEditing(null);
      if (sendNow && saved?._id) await send(saved);
      else fetchInvoices();
    } catch {
      // the error was shown as a toast
    } finally {
      setBusy((b) => (b === "form" ? "" : b));
    }
  };

  const cancel = async (inv: any) => {
    if (!window.confirm(`Cancel invoice ${invoiceDetails(inv).invoiceNumber}? Its Pay now link will stop working.`)) return;
    try {
      await cancelInvoice(inv._id);
      toast.success("Invoice cancelled");
      fetchInvoices();
    } catch {
      // the error was shown as a toast
    }
  };

  const markPaid = async (inv: any) => {
    if (!window.confirm(`Mark invoice ${invoiceDetails(inv).invoiceNumber} as paid (e.g. paid by e-Transfer)?`)) return;
    try {
      await updateInvoice(inv._id, { status: "paid" });
      fetchInvoices();
    } catch {
      // the error was shown as a toast
    }
  };

  return (
    <div>
      <PageHeader
        title="Invoices"
        description={`${invoices.length} invoices, ${formatMoney(total)} total.`}
        action={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              disabled={!settings}
              title={settings ? undefined : "Loading the saved settings…"}
              className="px-4 py-2.5 rounded-lg border border-sand/15 text-sand/80 text-sm font-body hover:border-signal disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Invoice settings
            </button>
            <button
              type="button"
              onClick={() => setEditing({})}
              className="bg-signal text-ink font-body font-medium text-sm px-5 py-2.5 rounded-lg whitespace-nowrap"
            >
              + New invoice
            </button>
          </div>
        }
      />

      {loading && invoices.length === 0 ? (
        <p className="text-sand/40 font-body text-sm">Loading…</p>
      ) : (
        <div className="bg-sand/[0.04] border border-sand/10 rounded-xl overflow-x-auto">
          <table className="w-full text-sm font-body">
            <thead>
              <tr className="text-left text-sand/40 border-b border-sand/10">
                <SortTh label="Invoice #" sortKey="id" sort={sort} onSort={toggle} />
                <SortTh label="Customer" sortKey="customer" sort={sort} onSort={toggle} />
                <SortTh label="Amount" sortKey="amount" sort={sort} onSort={toggle} />
                <SortTh label="Issued" sortKey="issued" sort={sort} onSort={toggle} />
                <SortTh label="Due" sortKey="due" sort={sort} onSort={toggle} />
                <SortTh label="Status" sortKey="status" sort={sort} onSort={toggle} />
                <th className="p-4 font-normal">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedInvoices.map((i: any) => {
                const invId = i._id || i.id || "";
                const d = invoiceDetails(i);
                const fromAdmin = i.source === "invoice";
                return (
                  <tr key={invId} className="border-b border-sand/5 last:border-0 align-top">
                    <td className="p-4 text-sand/70 font-mono text-xs whitespace-nowrap">{d.invoiceNumber}</td>
                    <td className="p-4 text-sand">
                      {i?.customerName}
                      {i?.customerEmail && <div className="text-sand/40 text-xs">{i.customerEmail}</div>}
                      <div className="text-sand/30 text-xs">{d.orderType}</div>
                    </td>
                    <td className="p-4 text-sand/70 whitespace-nowrap">{formatMoney(i?.amount || 0)}</td>
                    <td className="p-4 text-sand/50 whitespace-nowrap">{formatDate(i?.issuedAt)}</td>
                    <td className="p-4 text-sand/50 whitespace-nowrap">{formatDate(i?.dueAt)}</td>
                    <td className="p-4">
                      <StatusBadge status={i?.status || "draft"} />
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setViewing(i)} title="View invoice" aria-label="View invoice" className={iconBtn}>
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadInvoicePdf(i, settings)}
                          title="Download invoice as PDF"
                          aria-label="Download invoice as PDF"
                          className={iconBtn}
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
                          </svg>
                        </button>
                      </div>
                      {fromAdmin && (
                        <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
                          {i.status === "draft" && (
                            <button type="button" onClick={() => setEditing(i)} className={`${textBtn} text-sand/70`}>
                              Edit
                            </button>
                          )}
                          {(i.status === "draft" || i.status === "sent" || i.status === "overdue") && (
                            <button type="button" disabled={busy === invId} onClick={() => send(i)} className={`${textBtn} text-signal disabled:opacity-50`}>
                              {busy === invId ? "Sending…" : i.status === "draft" ? "Send" : "Resend"}
                            </button>
                          )}
                          {OPEN.includes(i.status) && i.payLink && (
                            <button type="button" onClick={() => setSharing(i)} className={`${textBtn} text-signal`}>
                              Share link / QR
                            </button>
                          )}
                          {OPEN.includes(i.status) && (
                            <button type="button" onClick={() => markPaid(i)} className={`${textBtn} text-sand/70`}>
                              Mark paid
                            </button>
                          )}
                          {(i.status === "draft" || OPEN.includes(i.status)) && (
                            <button type="button" onClick={() => cancel(i)} className={`${textBtn} text-rose-300`}>
                              Cancel
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <AdminModal open={!!viewing} onClose={() => setViewing(null)} title={viewing ? `Invoice ${invoiceDetails(viewing).invoiceNumber}` : "Invoice"}>
        {viewing && <InvoiceView invoice={viewing} settings={settings} />}
      </AdminModal>

      <AdminModal open={!!editing} onClose={() => setEditing(null)} title={editing?._id ? `Edit draft ${editing.number || ""}` : "New invoice"} wide>
        {editing && (
          <InvoiceForm
            products={products}
            initial={editing._id ? editing : undefined}
            defaultDueDate={daysFromToday(settings?.defaultDueDays ?? 14)}
            defaultCharges={invoiceCharges}
            saving={busy === "form"}
            onSubmit={saveDraft}
            onCancel={() => setEditing(null)}
          />
        )}
      </AdminModal>

      <AdminModal open={!!sharing} onClose={() => setSharing(null)} title="Share the pay link" wide>
        {sharing && (
          <SharePayLink
            url={sharing.payLink}
            title={`Invoice ${invoiceDetails(sharing).invoiceNumber}`}
            amountText={payAmountText(sharing)}
            cardFee={sharing.applyCardFee !== false}
            customerName={sharing.customerName}
            customerEmail={sharing.customerEmail}
            fileName={`greenpal-invoice-${invoiceDetails(sharing).invoiceNumber}`}
          />
        )}
      </AdminModal>

      <AdminModal open={settingsOpen} onClose={() => setSettingsOpen(false)} title="Invoice settings" wide>
        {settingsOpen && (
          <InvoiceSettingsForm
            initial={settings}
            saving={busy === "settings"}
            onCancel={() => setSettingsOpen(false)}
            onSave={async (values) => {
              setBusy("settings");
              try {
                setSettings(await saveInvoiceSettings(values));
                setSettingsOpen(false);
              } catch {
                // the error was shown as a toast
              } finally {
                setBusy("");
              }
            }}
          />
        )}
      </AdminModal>
    </div>
  );
}
