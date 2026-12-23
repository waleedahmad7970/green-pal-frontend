"use client";

import { useTableSort, SortTh, type SortAccessors } from "@/components/admin/sort";

import { useEffect, useState } from "react";
import { useInvoiceStore } from "@/lib/admin/slices/useInvoiceStore";
import { listOrders } from "@/lib/admin/services/orders";
import type { Order } from "@/lib/admin/types";
import {
  AdminModal,
  PageHeader,
} from "@/components/admin/ui";
import { safeFormatDate } from "@/lib/helpers/helper";
import { formatMoney, invoiceDetails } from "@/lib/admin/utils/invoiceDetails";
import { downloadInvoicePdf } from "@/lib/admin/utils/invoicePdf";

const iconBtn =
  "w-9 h-9 rounded-lg border border-sand/15 text-sand/70 hover:text-signal hover:border-signal transition-colors flex items-center justify-center";

// Full details of one invoice, shown in a popup (same numbers as the PDF)
function InvoiceView({ invoice }: { invoice: any }) {
  const d = invoiceDetails(invoice);
  const label = "text-[10px] uppercase tracking-wider text-sand/40";
  return (
    <div className="font-body text-sm text-sand/80 space-y-5">
      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
        <div><p className={label}>Invoice #</p><p className="font-mono text-sand">{d.invoiceNumber}</p></div>
        <div><p className={label}>Order #</p><p className="font-mono text-sand">{d.orderNumber}</p></div>
        <div><p className={label}>Type</p><p>{d.orderType}</p></div>
        <div><p className={label}>Status</p><p className="capitalize">{d.status}</p></div>
        <div><p className={label}>Issued</p><p>{d.issued}</p></div>
        <div><p className={label}>Due</p><p>{d.due}</p></div>
        <div><p className={label}>Paid on</p><p>{d.paidOn}</p></div>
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
          {d.gst > 0 && (
            <div className="flex justify-between"><span className="text-sand/50">GST (5%)</span><span>{formatMoney(d.gst)}</span></div>
          )}
          <div className="flex justify-between border-t border-sand/10 pt-2 mt-2 text-base">
            <span className="font-semibold text-sand">Total (CAD)</span>
            <span className="font-semibold text-signal">{formatMoney(d.total)}</span>
          </div>
        </div>
      </div>

      {d.payment && (
        <div>
          <p className={label}>Payment</p>
          <p className="mt-1">{d.payment.method} · paid on {d.paidOn}</p>
          {d.payment.receiptUrl && (
            <a href={d.payment.receiptUrl} target="_blank" rel="noopener noreferrer" className="text-signal text-xs hover:underline">
              View Stripe receipt
            </a>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => downloadInvoicePdf(invoice)}
        className="w-full h-11 rounded-full bg-signal text-ink font-display font-bold hover:opacity-90 transition-opacity"
      >
        Download PDF
      </button>
    </div>
  );
}

const invoiceSort: SortAccessors<any> = {
  id: (i) => (i._id || i.id || "").slice(-6),
  customer: (i) => i?.customerName,
  amount: (i) => i?.amount || 0,
  issued: (i) => (i?.issuedAt ? new Date(i.issuedAt).getTime() : null),
  due: (i) => (i?.dueAt ? new Date(i.dueAt).getTime() : null),
  status: (i) => i?.status,
};

export default function AdminInvoicesPage() {
  const { invoices, loading, fetchInvoices, } = useInvoiceStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const { sorted: sortedInvoices, sort, toggle } = useTableSort(invoices as any[], invoiceSort);
  const [viewing, setViewing] = useState<any | null>(null);

  useEffect(() => {
    fetchInvoices();
    listOrders().then((res) => {
      const orderData = (res as any)?.data || res || [];
      setOrders(Array.isArray(orderData) ? orderData : []);
    }).catch(console.error);
  }, [fetchInvoices]);



  const total = invoices.reduce((s, i) => s + (i.amount || 0), 0);

  return (
    <div>
      <PageHeader
        title="Invoices"
        description={`${invoices.length} invoices, $${total?.toFixed(2)} total.`}
      />

      {loading && invoices.length === 0 ? (
        <p className="text-sand/40 font-body text-sm">Loading…</p>
      ) : (
        <div className="bg-sand/[0.04] border border-sand/10 rounded-xl overflow-x-auto">
          <table className="w-full text-sm font-body">
            <thead>
              <tr className="text-left text-sand/40 border-b border-sand/10">
                <SortTh label="Invoice ID" sortKey="id" sort={sort} onSort={toggle} />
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
                return (
                  <tr key={invId} className="border-b border-sand/5 last:border-0">
                    <td className="p-4 text-sand/70 font-mono text-xs">{invId.slice(-6)}</td>
                    <td className="p-4 text-sand">{i?.customerName}</td>
                    <td className="p-4 text-sand/70">${(i?.amount || 0)?.toFixed(2)}</td>
                    <td className="p-4 text-sand/50">{safeFormatDate(i?.issuedAt)}</td>
                    <td className="p-4 text-sand/50">{safeFormatDate(i?.dueAt)}</td>
                    <td className="p-4">
                      <span className="text-xs capitalize px-2.5 py-1 rounded-full border border-sand/15 text-sand/80">
                        {i?.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setViewing(i)}
                          title="View invoice"
                          aria-label="View invoice"
                          className={iconBtn}
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadInvoicePdf(i)}
                          title="Download invoice as PDF"
                          aria-label="Download invoice as PDF"
                          className={iconBtn}
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <AdminModal
        open={!!viewing}
        onClose={() => setViewing(null)}
        title={viewing ? `Invoice #${invoiceDetails(viewing).invoiceNumber}` : "Invoice"}
      >
        {viewing && <InvoiceView invoice={viewing} />}
      </AdminModal>
    </div>
  );
}