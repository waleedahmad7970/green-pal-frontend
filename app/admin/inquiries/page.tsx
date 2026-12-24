"use client";

import { useTableSort, SortTh, type SortAccessors } from "@/components/admin/sort";

import { useEffect, useState } from "react";
import { useAdminInquiryStore } from "@/lib/admin/slices/useAdminInquiryStore";
import {
  PageHeader,
  StatusBadge,
  AdminModal,
  FormField,
  PrimaryButton,
  inputClass,
} from "@/components/admin/ui";
import { downloadInquiryPdf } from "@/lib/admin/utils/inquiryPdf";
import { cardChargesFor } from "@/lib/helpers/cardFee";

const statusOptions = ["pending", "meeting_scheduled", "cancelled"];

const inquirySort: SortAccessors<any> = {
  id: (q) => q._id?.slice(-6),
  customer: (q) => (typeof q.user === "object" && q.user?.name) || q.customerName || "",
  product: (q) =>
    q.planTier
      ? (typeof q.planTier === "object" ? q.planTier?.name : "") || q.productName
      : (typeof q.product === "object" ? q.product?.productName || q.product?.name : "") || q.productName,
  message: (q) => q.message,
  price: (q) => q.customPrice || null,
  date: (q) => new Date(q.createdAt).getTime(),
  status: (q) => q.status,
};

export default function AdminInquiriesPage() {
  const { inquiries, isLoading, fetchInquiries, updateStatus, generateLink } =
    useAdminInquiryStore();

  const [linkModal, setLinkModal] = useState<string | null>(null); // inquiryId
  const [priceInput, setPriceInput] = useState("");
  const [generating, setGenerating] = useState(false);
  const [filterStatus, setFilterStatus] = useState("");
  const { sorted: sortedInquiries, sort, toggle } = useTableSort(inquiries as any[], inquirySort);

  useEffect(() => {
    fetchInquiries(filterStatus || undefined);
  }, [fetchInquiries, filterStatus]);

  const handleGenerateLink = async () => {
    if (!linkModal) return;
    const cents = Math.round(parseFloat(priceInput) * 100);
    if (!cents || cents <= 0) return;
    setGenerating(true);
    try {
      await generateLink(linkModal, cents);
      setLinkModal(null);
      setPriceInput("");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Inquiries"
        description="Product and plan tier inquiries from customers. Review, schedule meetings, and generate payment links."
        action={
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-transparent text-sm font-body border border-sand/15 rounded-lg px-3 py-2 outline-none cursor-pointer text-sand"
          >
            <option value="" className="bg-ink">All statuses</option>
            <option value="pending" className="bg-ink">Pending</option>
            <option value="meeting_scheduled" className="bg-ink">Meeting Scheduled</option>
            <option value="link_sent" className="bg-ink">Link Sent</option>
            <option value="completed" className="bg-ink">Completed</option>
            <option value="cancelled" className="bg-ink">Cancelled</option>
          </select>
        }
      />

      {isLoading && inquiries.length === 0 ? (
        <p className="text-sand/40 font-body text-sm">Loading inquiries…</p>
      ) : inquiries.length === 0 ? (
        <p className="text-sand/40 font-body text-sm">No inquiries found.</p>
      ) : (
        <div className="bg-sand/[0.04] border border-sand/10 rounded-xl overflow-x-auto">
          <table className="w-full text-sm font-body">
            <thead>
              <tr className="text-left text-sand/40 border-b border-sand/10">
                <SortTh label="ID" sortKey="id" sort={sort} onSort={toggle} />
                <SortTh label="Customer" sortKey="customer" sort={sort} onSort={toggle} />
                <SortTh label="Product / Tier" sortKey="product" sort={sort} onSort={toggle} />
                <SortTh label="Message" sortKey="message" sort={sort} onSort={toggle} />
                <SortTh label="Price" sortKey="price" sort={sort} onSort={toggle} />
                <SortTh label="Date" sortKey="date" sort={sort} onSort={toggle} />
                <SortTh label="Status" sortKey="status" sort={sort} onSort={toggle} />
                <th className="p-4 font-normal">Actions</th>
                <th className="p-4 font-normal">PDF</th>
              </tr>
            </thead>
            <tbody>
              {sortedInquiries.map((inq: any) => {
                const id = inq._id;
                // Guest inquiries have no account: use the name and email they typed in
                const account = typeof inq.user === "object" ? inq.user : null;
                const isGuest = !account;
                const userName = account?.name || inq.customerName || "—";
                const userEmail = account?.email || inq.customerEmail || "";
                const userPhone = inq.customerPhone || "";

                // A tier inquiry has a planTier and no product
                const isTier = !!inq.planTier;
                const productName = isTier
                  ? (typeof inq.planTier === "object" ? inq.planTier?.name : "") ||
                  inq.productName
                  : (typeof inq.product === "object"
                    ? inq.product?.productName || inq.product?.name
                    : "") || inq.productName;

                return (
                  <tr key={id} className="border-b border-sand/5 last:border-0">
                    <td className="p-4 text-sand/70 font-mono text-xs">
                      {id.slice(-6)}
                    </td>
                    <td className="p-4 text-sand">
                      {userName}
                      {isGuest && (
                        <span className="ml-2 text-[10px] uppercase tracking-wider border border-sand/30 text-sand/70 px-1.5 py-0.5 rounded font-bold">
                          Guest
                        </span>
                      )}
                      {userEmail && (
                        <div className="text-sand/40 text-xs">{userEmail}</div>
                      )}
                      {userPhone && (
                        <div className="text-sand/40 text-xs">{userPhone}</div>
                      )}
                    </td>
                    <td className="p-4 text-sand/70">
                      {productName || "—"}
                      {isTier && (
                        <span className="ml-2 text-[10px] uppercase tracking-wider bg-signal text-black px-1.5 py-0.5 rounded font-bold">
                          Tier
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-sand/50 max-w-[200px] truncate">
                      {inq.message}
                    </td>
                    <td className="p-4 text-sand/70">
                      {inq.customPrice
                        ? `$${(inq.customPrice / 100).toFixed(2)}`
                        : "—"}
                    </td>
                    <td className="p-4 text-sand/50 text-xs">
                      {new Date(inq.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      {["completed", "cancelled", "link_sent"].includes(inq.status) ? (
                        <StatusBadge status={inq.status.replace("_", " ")} />
                      ) : (
                        <select
                          value={inq.status}
                          onChange={(e) => updateStatus(id, e.target.value)}
                          className="bg-transparent text-xs font-body border border-sand/15 rounded-full px-2.5 py-1 outline-none cursor-pointer text-sand"
                        >
                          {statusOptions.map((s) => (
                            <option key={s} value={s} className="bg-ink">
                              {s.replace("_", " ")}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td className="p-4">
                      {!["completed", "cancelled"].includes(inq.status) && (
                        <PrimaryButton
                          onClick={() => {
                            setLinkModal(id);
                            // Start from the agreed price, else the tier's listed price
                            setPriceInput(
                              inq.customPrice
                                ? (inq.customPrice / 100).toFixed(2)
                                : inq.planTier?.price
                                  ? Number(inq.planTier.price).toFixed(2)
                                  : ""
                            );
                          }}
                        >
                          {inq.status === "link_sent"
                            ? "Resend Link"
                            : "Generate Link"}
                        </PrimaryButton>
                      )}
                    </td>
                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() => downloadInquiryPdf(inq)}
                        title="Download inquiry as PDF"
                        aria-label="Download inquiry as PDF"
                        className="w-9 h-9 rounded-lg border border-sand/15 text-sand/70 hover:text-signal hover:border-signal transition-colors flex items-center justify-center"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Generate checkout link modal */}
      <AdminModal
        open={!!linkModal}
        onClose={() => setLinkModal(null)}
        title="Generate Payment Link"
      >
        <FormField label="Custom Price (CAD)">
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="e.g. 500.00"
            value={priceInput}
            onChange={(e) => setPriceInput(e.target.value)}
            className={inputClass}
          />
        </FormField>
        {Number(priceInput) > 0 && (() => {
              const debit = cardChargesFor(Number(priceInput), "debit");
              const credit = cardChargesFor(Number(priceInput), "credit");
              return (
                <p className="text-sand/50 text-xs font-body -mt-2 mb-3">
                  Customer pays by debit card <span className="text-sand">${debit.total.toFixed(2)} CAD</span> (price + GST) or by
                  credit card <span className="text-sand">${credit.total.toFixed(2)} CAD</span> (+ card processing fee (2%) $
                  {credit.processingFee.toFixed(2)} and GST on it). The email has both links.
                </p>
              );
            })()}
        <p className="text-sand/40 text-xs font-body mb-6">
          This will create a Stripe Checkout link and send it to the customer.
          The link expires in 24 hours.
        </p>
        <PrimaryButton
          onClick={handleGenerateLink}
          disabled={generating || !priceInput || parseFloat(priceInput) <= 0}
        >
          {generating ? "Generating…" : "Generate & Send"}
        </PrimaryButton>
      </AdminModal>
    </div>
  );
}