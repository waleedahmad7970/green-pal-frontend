"use client";

// New invoice / edit a draft invoice (Admin > Invoices).
// The totals shown here are a preview with the same rules as the server
// ($50 delivery per station, $10 for Swag only, 5% GST per line); the server works them out again on save.
import { useMemo, useState } from "react";
import { FormField, inputClass } from "@/components/admin/ui";
import { CANADIAN_PHONE_PLACEHOLDER, formatCanadianPhone } from "@/lib/helpers/helper";
import { formatMoney } from "@/lib/admin/utils/invoiceDetails";
import type { InvoiceDraftInput } from "@/lib/admin/services/invoices";
import { ALL_CHARGES, type Charges } from "@/lib/helpers/cardFee";

interface ProductOption {
  _id: string;
  model: string;
  productName?: string;
  price?: number;
  category?: string;
  stationsCount?: number;
}

interface Line {
  productId: string; // "" = a free line
  description: string;
  quantity: string;
  unitPrice: string; // "" = the product's price
}

const emptyLine = (): Line => ({ productId: "", description: "", quantity: "1", unitPrice: "" });

const cents = (n: number) => Math.round(n * 100);
const gstCents = (lineCents: number) => Math.floor((lineCents * 5 + 50) / 100); // 5%, half a cent rounds up (like Stripe)
const isSwag = (p?: ProductOption) => String(p?.category || "").trim().toLowerCase() === "swag";

export default function InvoiceForm({
  products,
  initial,
  defaultDueDate,
  defaultCharges = ALL_CHARGES,
  saving,
  onSubmit,
  onCancel,
}: {
  products: ProductOption[];
  initial?: any; // a draft invoice to edit
  defaultDueDate: string; // YYYY-MM-DD
  defaultCharges?: Charges; // a new invoice's GST / card fee, from Admin > Settings > Tax & fee settings
  saving: boolean;
  onSubmit: (data: InvoiceDraftInput, sendNow: boolean) => void;
  onCancel: () => void;
}) {
  const byId = useMemo(() => new Map(products.map((p) => [p._id, p])), [products]);
  const [customerName, setCustomerName] = useState(initial?.customerName || "");
  const [customerEmail, setCustomerEmail] = useState(initial?.customerEmail || "");
  const [customerPhone, setCustomerPhone] = useState(initial?.customerPhone || "");
  const [customerAddress, setCustomerAddress] = useState(initial?.customerAddress || "");
  const [lines, setLines] = useState<Line[]>(
    initial?.items?.length
      ? initial.items.map((i: any) => ({
          productId: i.product ? String(i.product) : "",
          description: i.description || "",
          quantity: String(i.quantity || 1),
          unitPrice: String(i.unitPrice ?? ""),
        }))
      : [emptyLine()],
  );
  // New invoice: automatic delivery ($50 per station). Editing a saved draft: keep its saved delivery
  // amount (it may have been typed by hand, e.g. $0 for pick-up); tick the box to go back to automatic.
  const [autoDelivery, setAutoDelivery] = useState(!initial?._id);
  const [delivery, setDelivery] = useState(initial?.delivery !== undefined ? String(initial.delivery) : "");
  const [dueAt, setDueAt] = useState((initial?.dueAt || defaultDueDate || "").slice(0, 10));
  const [notes, setNotes] = useState(initial?.notes || "");
  // This invoice's GST and card fee: a saved draft keeps its own, a new invoice starts from the settings
  const [applyGst, setApplyGst] = useState<boolean>(initial?.applyGst ?? defaultCharges.gst);
  const [applyCardFee, setApplyCardFee] = useState<boolean>(initial?.applyCardFee ?? defaultCharges.cardFee);
  const [error, setError] = useState("");

  const setLine = (idx: number, patch: Partial<Line>) => setLines((ls) => ls.map((l, i) => (i === idx ? { ...l, ...patch } : l)));

  // Preview of the totals
  const preview = useMemo(() => {
    let subtotalC = 0;
    let taxC = 0;
    const stationLines: { p: ProductOption; q: number }[] = [];
    let anyProduct = false;
    for (const l of lines) {
      const p = l.productId ? byId.get(l.productId) : undefined;
      const q = Math.max(0, Math.floor(Number(l.quantity) || 0));
      const unit = l.unitPrice !== "" ? Number(l.unitPrice) : Number(p?.price || 0);
      const lineC = cents(unit || 0) * q;
      subtotalC += lineC;
      if (applyGst) taxC += gstCents(lineC);
      if (p) {
        anyProduct = true;
        stationLines.push({ p, q });
      }
    }
    let deliveryAmount = 0;
    if (!autoDelivery) deliveryAmount = Number(delivery) || 0;
    else if (anyProduct) {
      if (stationLines.every((s) => isSwag(s.p))) deliveryAmount = 10;
      else {
        const stations = stationLines.filter((s) => !isSwag(s.p)).reduce((n, s) => n + Math.max(1, s.p.stationsCount || 1) * s.q, 0);
        deliveryAmount = 50 * Math.max(1, stations);
      }
    }
    const deliveryC = cents(deliveryAmount);
    if (applyGst && deliveryC > 0) taxC += gstCents(deliveryC);
    // Paid by credit card online: + 2% card processing fee (half a cent up) and GST on it (same rules as the server)
    const feeC = applyCardFee ? Math.floor(((subtotalC + deliveryC) * 2 + 50) / 100) : 0;
    const byCardC = subtotalC + deliveryC + taxC + feeC + (applyGst && feeC > 0 ? gstCents(feeC) : 0);
    return {
      subtotal: subtotalC / 100,
      delivery: deliveryC / 100,
      gst: taxC / 100,
      total: (subtotalC + deliveryC + taxC) / 100,
      cardFee: feeC / 100,
      byCard: byCardC / 100,
    };
  }, [lines, byId, autoDelivery, delivery, applyGst, applyCardFee]);

  const submit = (sendNow: boolean) => {
    setError("");
    if (customerName.trim().length < 2) return setError("Please enter the customer's name.");
    if (!/^\S+@\S+\.\S+$/.test(customerEmail.trim())) return setError("Please enter the customer's email.");
    for (const [i, l] of lines.entries()) {
      if (!l.productId && !l.description.trim()) return setError(`Line ${i + 1}: pick a product or type a description.`);
      if (!(Number(l.quantity) >= 1)) return setError(`Line ${i + 1}: quantity must be at least 1.`);
      if (!l.productId && l.unitPrice === "") return setError(`Line ${i + 1}: please enter a price.`);
    }
    if (!autoDelivery && !(Number(delivery) >= 0)) return setError("Delivery must be 0 or more.");
    onSubmit(
      {
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim(),
        customerAddress: customerAddress.trim(),
        items: lines.map((l) => ({
          // A product deleted since the draft was saved is kept as a custom line (its name and price stay)
          ...(l.productId && (products.length === 0 || byId.has(l.productId)) ? { productId: l.productId } : {}),
          description: l.description.trim(),
          quantity: Math.floor(Number(l.quantity)),
          unitPrice: l.unitPrice === "" ? "" : Number(l.unitPrice),
        })),
        delivery: autoDelivery ? "" : Number(delivery),
        dueAt,
        notes: notes.trim(),
        applyGst,
        applyCardFee,
      },
      sendNow,
    );
  };

  const small = "text-[11px] text-sand/40 font-body";

  return (
    <div className="font-body">
      <div className="grid sm:grid-cols-2 gap-x-4">
        <FormField label="Customer name *">
          <input className={inputClass} value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
        </FormField>
        <FormField label="Customer email *">
          <input className={inputClass} type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} />
        </FormField>
        <FormField label="Phone">
          <input
            className={inputClass}
            type="tel"
            inputMode="tel"
            placeholder={CANADIAN_PHONE_PLACEHOLDER}
            value={customerPhone}
            onChange={(e) => setCustomerPhone(formatCanadianPhone(e.target.value))}
          />
        </FormField>
        <FormField label="Due date">
          <input className={inputClass} type="date" value={dueAt} onChange={(e) => setDueAt(e.target.value)} />
        </FormField>
      </div>
      <FormField label="Address (optional)">
        <textarea className={inputClass} rows={2} value={customerAddress} onChange={(e) => setCustomerAddress(e.target.value)} />
      </FormField>

      <p className="text-sm text-sand/50 mb-2">Items</p>
      <div className="space-y-3 mb-3">
        {lines.map((l, idx) => {
          const p = l.productId ? byId.get(l.productId) : undefined;
          return (
            <div key={idx} className="grid grid-cols-12 gap-2 items-start border border-sand/10 rounded-lg p-3">
              <div className="col-span-12 sm:col-span-5">
                <select
                  className={inputClass}
                  value={l.productId}
                  onChange={(e) => setLine(idx, { productId: e.target.value })}
                  aria-label={`Line ${idx + 1} product`}
                >
                  <option value="">Custom line (type below)</option>
                  {products.map((o) => (
                    <option key={o._id} value={o._id}>
                      {(o.productName || o.model) + (o.productName && o.productName !== o.model ? ` (${o.model})` : "")}
                      {o.price ? ` · ${formatMoney(o.price)}` : ""}
                    </option>
                  ))}
                </select>
                <input
                  className={`${inputClass} mt-2`}
                  placeholder={p ? `Name on invoice (default: ${p.productName || p.model})` : "Description *"}
                  value={l.description}
                  onChange={(e) => setLine(idx, { description: e.target.value })}
                  aria-label={`Line ${idx + 1} description`}
                />
              </div>
              <div className="col-span-4 sm:col-span-2">
                <input
                  className={inputClass}
                  type="number"
                  min={1}
                  value={l.quantity}
                  onChange={(e) => setLine(idx, { quantity: e.target.value })}
                  aria-label={`Line ${idx + 1} quantity`}
                />
                <p className={small}>Qty</p>
              </div>
              <div className="col-span-6 sm:col-span-4">
                <input
                  className={inputClass}
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder={p?.price ? String(p.price) : "0.00"}
                  value={l.unitPrice}
                  onChange={(e) => setLine(idx, { unitPrice: e.target.value })}
                  aria-label={`Line ${idx + 1} unit price`}
                />
                <p className={small}>{p ? "Unit price (empty = product price)" : "Unit price *"}</p>
              </div>
              <div className="col-span-2 sm:col-span-1 flex justify-end">
                {lines.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setLines((ls) => ls.filter((_, i) => i !== idx))}
                    className="text-rose-300 text-lg leading-none px-2 py-2"
                    aria-label={`Remove line ${idx + 1}`}
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <button type="button" onClick={() => setLines((ls) => [...ls, emptyLine()])} className="text-signal text-sm hover:underline mb-5">
        + Add line
      </button>

      <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2 mb-4">
        <div>
          <label className="flex items-center gap-2 text-sm text-sand/70 mb-2">
            <input type="checkbox" checked={autoDelivery} onChange={(e) => setAutoDelivery(e.target.checked)} />
            Delivery: $50 per station ($10 Swag only)
          </label>
          {!autoDelivery && (
            <input
              className={inputClass}
              type="number"
              min={0}
              step="0.01"
              placeholder="Delivery amount"
              value={delivery}
              onChange={(e) => setDelivery(e.target.value)}
              aria-label="Delivery amount"
            />
          )}
        </div>
        <div className="text-sm space-y-1 sm:text-right">
          <p className="text-sand/60">Subtotal {formatMoney(preview.subtotal)}</p>
          <p className="text-sand/60">Delivery {formatMoney(preview.delivery)}</p>
          {applyGst && <p className="text-sand/60">GST (5%) {formatMoney(preview.gst)}</p>}
          <p className="text-sand font-semibold text-base">Total {formatMoney(preview.total)}</p>
          {applyCardFee ? (
            <p className="text-sand/50 text-xs">
              Paid by debit card: {formatMoney(preview.total)} · by credit card: {formatMoney(preview.byCard)} (+{" "}
              {formatMoney(preview.cardFee)} card fee 2%{applyGst ? " and GST on it" : ""})
            </p>
          ) : (
            <p className="text-sand/50 text-xs">No card fee: every card pays {formatMoney(preview.total)}</p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-2 mb-4 text-sm text-sand/70">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={applyGst} onChange={(e) => setApplyGst(e.target.checked)} />
          Add GST 5%
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={applyCardFee} onChange={(e) => setApplyCardFee(e.target.checked)} />
          Add card fee 2% (credit cards paying online)
        </label>
      </div>

      <FormField label="Note to the customer (optional, shown on the invoice)">
        <textarea className={inputClass} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </FormField>

      {error && <p className="text-rose-300 text-sm mb-3">{error}</p>}
      <div className="flex flex-wrap gap-3 justify-end">
        <button type="button" onClick={onCancel} className="px-5 py-2.5 rounded-lg border border-sand/15 text-sand/70 text-sm">
          Cancel
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => submit(false)}
          className="px-5 py-2.5 rounded-lg border border-signal text-signal text-sm disabled:opacity-50"
        >
          Save draft
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => submit(true)}
          className="bg-signal text-ink font-medium text-sm px-5 py-2.5 rounded-lg disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save & send"}
        </button>
      </div>
    </div>
  );
}
