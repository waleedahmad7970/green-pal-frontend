"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { AdminModal, FormField, PageHeader, PrimaryButton, inputClass } from "@/components/admin/ui";
import SharePayLink from "@/components/admin/SharePayLink";
import {
  cancelPaymentLink,
  createPaymentLink,
  fetchPaymentLinks,
  type CustomPaymentLink,
} from "@/lib/admin/services/paymentLinkAdminService";
import type { Charges } from "@/lib/helpers/cardFee";
import { DEFAULT_CHARGES } from "@/lib/site/services/paymentSettings";
import ChargesPreview from "@/components/admin/ChargesPreview";
import { getPaymentCharges } from "@/lib/admin/services/paymentSettings";

const fmt = (n: number, currency: string) => `$${n.toFixed(2)} ${currency.toUpperCase()}`;
// What the customer pays: debit card (no fee) / credit card (+ 2% fee). Older links: one amount.
const money = (l: CustomPaymentLink) =>
  l.applyCardFee !== false && l.debitTotal && l.debitTotal > 0 && l.total
    ? `Debit ${fmt(l.debitTotal, l.currency)} · Credit ${fmt(l.total, l.currency)}`
    : fmt(l.total && l.total > 0 ? l.total : l.amount, l.currency);

const STATUS_STYLE: Record<CustomPaymentLink["status"], string> = {
  active: "bg-emerald-400/15 text-emerald-300",
  paid: "bg-sky-400/15 text-sky-300",
  cancelled: "bg-sand/10 text-sand/50",
};

const emptyForm = {
  title: "",
  amount: "",
  currency: "cad" as "cad" | "usd",
  description: "",
  note: "",
  customerName: "",
  customerEmail: "",
  reusable: false,
  // the settings' default for Admin payment links: no GST, no card fee (replaced once the settings load)
  applyGst: DEFAULT_CHARGES.paymentLink.gst,
  applyCardFee: DEFAULT_CHARGES.paymentLink.cardFee,
};

async function copyText(text: string, okMessage: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(okMessage);
  } catch {
    toast.error("Could not copy. Select the link and copy it manually.");
  }
}

export default function AdminPaymentLinksPage() {
  const [links, setLinks] = useState<CustomPaymentLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState<CustomPaymentLink | null>(null);
  const [sharing, setSharing] = useState<CustomPaymentLink | null>(null); // link shown in the Share window
  // Admin > Settings > Tax & fee settings for payment links: where a new link's checkboxes start
  const [linkCharges, setLinkCharges] = useState<Charges>(DEFAULT_CHARGES.paymentLink);
  const freshForm = useCallback(
    () => ({ ...emptyForm, applyGst: linkCharges.gst, applyCardFee: linkCharges.cardFee }),
    [linkCharges],
  );

  const load = useCallback(async () => {
    try {
      setLinks(await fetchPaymentLinks());
    } catch {
      toast.error("Failed to fetch payment links");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    getPaymentCharges()
      .then((c) => {
        setLinkCharges(c.paymentLink);
        setForm((f) => ({ ...f, applyGst: c.paymentLink.gst, applyCardFee: c.paymentLink.cardFee }));
      })
      .catch(() => setLinkCharges(DEFAULT_CHARGES.paymentLink));
  }, [load]);

  const set = (key: keyof typeof emptyForm, value: string | boolean) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!Number.isFinite(amount) || amount < 1) {
      toast.error("Enter an amount of at least 1");
      return;
    }
    try {
      setSaving(true);
      const link = await createPaymentLink({
        title: form.title.trim(),
        amount,
        currency: form.currency,
        description: form.description.trim(),
        note: form.note.trim(),
        customerName: form.customerName.trim(),
        customerEmail: form.customerEmail.trim(),
        reusable: form.reusable,
        applyGst: form.applyGst,
        applyCardFee: form.applyCardFee,
      });
      setCreated(link);
      setForm(freshForm());
      toast.success("Payment link created");
      load();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || (typeof error === "string" ? error : "Failed to create link"),
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async (link: CustomPaymentLink) => {
    if (!window.confirm(`Stop this link from working?\n${link.title} — ${money(link)}`)) return;
    try {
      await cancelPaymentLink(link._id);
      toast.success("Link cancelled");
      load();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to cancel link");
    }
  };

  return (
    <div>
      <PageHeader
        title="Payment Links"
        description="Create a custom-amount payment link, then share the link or the QR code. Payments appear in Deposits as “Custom”."
      />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-10">
        <form
          onSubmit={handleCreate}
          className="bg-sand/[0.04] border border-sand/10 rounded-xl p-6"
        >
          <h2 className="font-display text-lg font-bold text-sand mb-4">New payment link</h2>

          <FormField label="Title (shown to the customer)">
            <input
              className={inputClass}
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="e.g. Installation payment"
              maxLength={100}
              required
            />
          </FormField>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <FormField label="Amount">
                <input
                  className={inputClass}
                  type="number"
                  min="1"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => set("amount", e.target.value)}
                  placeholder="1500.00"
                  required
                />
              </FormField>
              {Number(form.amount) >= 1 && (
                <ChargesPreview
                  amount={Number(form.amount)}
                  charges={{ gst: form.applyGst, cardFee: form.applyCardFee }}
                  currency={form.currency}
                  choiceNote="They choose on the pay page."
                />
              )}
            </div>
            <FormField label="Currency">
              <select
                className={inputClass}
                value={form.currency}
                onChange={(e) => set("currency", e.target.value)}
              >
                <option value="cad" className="bg-ink">CAD</option>
                <option value="usd" className="bg-ink">USD</option>
              </select>
            </FormField>
          </div>

          <FormField label="Description (shown to the customer, optional)">
            <textarea
              className={inputClass}
              rows={3}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              maxLength={500}
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Customer name (optional)">
              <input
                className={inputClass}
                value={form.customerName}
                onChange={(e) => set("customerName", e.target.value)}
              />
            </FormField>
            <FormField label="Customer email (optional, pre-fills checkout)">
              <input
                className={inputClass}
                type="email"
                value={form.customerEmail}
                onChange={(e) => set("customerEmail", e.target.value)}
              />
            </FormField>
          </div>

          <FormField label="Internal note / reference (optional, saved on the deposit)">
            <input
              className={inputClass}
              value={form.note}
              onChange={(e) => set("note", e.target.value)}
              maxLength={200}
            />
          </FormField>

          <div className="flex flex-wrap gap-x-6 gap-y-2 mb-3 text-sm text-sand/60 font-body">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.applyGst} onChange={(e) => set("applyGst", e.target.checked)} />
              Add GST 5%
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.applyCardFee} onChange={(e) => set("applyCardFee", e.target.checked)} />
              Add card fee 2% (credit cards)
            </label>
          </div>

          <label className="flex items-start gap-2 mb-5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.reusable}
              onChange={(e) => set("reusable", e.target.checked)}
              className="mt-1"
            />
            <span className="text-sm text-sand/60 font-body">
              Reusable link. Leave unticked for a one-time link that stops working after the first
              payment.
            </span>
          </label>

          <PrimaryButton type="submit" disabled={saving}>
            {saving ? "Creating…" : "Create payment link"}
          </PrimaryButton>
        </form>

        <div className="bg-sand/[0.04] border border-sand/10 rounded-xl p-6">
          <h2 className="font-display text-lg font-bold text-sand mb-4">Share</h2>
          {created ? (
            <div>
              <SharePayLink
                url={created.url}
                title={created.title}
                amountText={money(created)}
                cardFee={created.applyCardFee !== false}
                customerName={created.customerName}
                customerEmail={created.customerEmail}
                fileName={`greenpal-payment-${created.title}`}
              />
              <p className="text-sand/40 text-xs font-body mt-3">
                {created.reusable ? "Reusable link." : "One-time link: it stops working after the first payment."}
              </p>
            </div>
          ) : (
            <p className="text-sand/40 font-body text-sm">
              The link and QR code appear here after you create one. You can also find every link
              below.
            </p>
          )}
        </div>
      </div>

      <h2 className="font-display text-lg font-bold text-sand mb-4">Created links</h2>
      {loading ? (
        <p className="text-sand/40 font-body text-sm">Loading…</p>
      ) : links.length === 0 ? (
        <p className="text-sand/40 font-body text-sm">No links created yet.</p>
      ) : (
        <div className="bg-sand/[0.04] border border-sand/10 rounded-xl overflow-x-auto">
          <table className="w-full text-sm font-body">
            <thead>
              <tr className="text-left text-sand/40 border-b border-sand/10">
                <th className="p-4 font-normal">Title</th>
                <th className="p-4 font-normal">Customer pays</th>
                <th className="p-4 font-normal">Customer</th>
                <th className="p-4 font-normal">Status</th>
                <th className="p-4 font-normal">Created by</th>
                <th className="p-4 font-normal">Actions</th>
              </tr>
            </thead>
            <tbody>
              {links.map((l) => (
                <tr key={l._id} className="border-b border-sand/5 last:border-0 align-top">
                  <td className="p-4 text-sand">
                    {l.title}
                    {l.note && <div className="text-sand/40 text-xs">{l.note}</div>}
                  </td>
                  <td className="p-4 text-sand/70 whitespace-nowrap">
                    {money(l)}
                    {(l.processingFee || 0) > 0 && (
                      <div className="text-sand/40 text-xs">
                        {fmt(l.amount, l.currency)}
                        {l.applyGst !== false ? " + GST" : " (no GST)"}
                        {l.applyCardFee !== false ? " (+ 2% fee on credit)" : " (no card fee)"}
                      </div>
                    )}
                  </td>
                  <td className="p-4 text-sand/70">
                    {l.customerName || l.customerEmail ? (
                      <>
                        {l.customerName}
                        <div className="text-sand/40 text-xs">{l.customerEmail}</div>
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="p-4">
                    <span
                      className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_STYLE[l.status]}`}
                    >
                      {l.status}
                    </span>
                    {l.reusable && (
                      <div className="text-sand/40 text-xs mt-1">
                        reusable · {l.paidCount} paid
                      </div>
                    )}
                  </td>
                  <td className="p-4 text-xs whitespace-nowrap">
                    <div className="text-sand/80">
                      {l.createdBy?.name || l.createdBy?.email || "—"}
                    </div>
                    {l.createdBy?.name && l.createdBy?.email && (
                      <div className="text-sand/40">{l.createdBy.email}</div>
                    )}
                    <div className="text-sand/50 mt-1">{new Date(l.createdAt).toLocaleString()}</div>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-3 items-center">
                      <button
                        type="button"
                        onClick={() => copyText(l.url, "Link copied")}
                        className="text-signal text-xs hover:underline"
                      >
                        Copy link
                      </button>
                      <button
                        type="button"
                        onClick={() => setSharing(l)}
                        className="text-signal text-xs hover:underline"
                      >
                        Share / QR
                      </button>
                      {l.status === "active" && (
                        <button
                          type="button"
                          onClick={() => handleCancel(l)}
                          className="text-rose-300 text-xs hover:underline"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AdminModal open={!!sharing} onClose={() => setSharing(null)} title="Share the payment link" wide>
        {sharing && (
          <SharePayLink
            url={sharing.url}
            title={sharing.title}
            amountText={money(sharing)}
            cardFee={sharing.applyCardFee !== false}
            customerName={sharing.customerName}
            customerEmail={sharing.customerEmail}
            fileName={`greenpal-payment-${sharing.title}`}
          />
        )}
      </AdminModal>
    </div>
  );
}
