"use client";

// Admin > Invoices > Invoice settings: what every invoice shows about Greenpal.
import { useState } from "react";
import { FormField, inputClass } from "@/components/admin/ui";
import { DEFAULT_INVOICE_SETTINGS, type InvoiceSettings } from "@/lib/admin/utils/invoiceDetails";

export default function InvoiceSettingsForm({
  initial,
  saving,
  onSave,
  onCancel,
}: {
  initial: Partial<InvoiceSettings> | null;
  saving: boolean;
  onSave: (values: InvoiceSettings) => void;
  onCancel: () => void;
}) {
  const [v, setV] = useState<InvoiceSettings>({ ...DEFAULT_INVOICE_SETTINGS, ...(initial || {}) });
  const [error, setError] = useState("");
  const set = (k: keyof InvoiceSettings) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setV((s) => ({ ...s, [k]: k === "defaultDueDays" ? Number(e.target.value) : e.target.value }));

  const save = () => {
    setError("");
    if (v.businessName.trim().length < 2) return setError("Please enter the business name.");
    if (!/^[A-Za-z0-9]{1,8}$/.test(v.numberPrefix.trim())) return setError("Invoice number prefix: 1 to 8 letters or numbers.");
    if (!(v.defaultDueDays >= 0 && v.defaultDueDays <= 365)) return setError("Days to pay: 0 to 365.");
    onSave({ ...v, numberPrefix: v.numberPrefix.trim().toUpperCase() });
  };

  return (
    <div className="font-body">
      <p className="text-sm text-sand/50 mb-5">
        Printed on every invoice and in the invoice emails. Changes apply to invoices you download or send from now on.
      </p>
      <div className="grid sm:grid-cols-2 gap-x-4">
        <FormField label="Business name *">
          <input className={inputClass} value={v.businessName} onChange={set("businessName")} />
        </FormField>
        <FormField label="GST/HST number">
          <input className={inputClass} placeholder="e.g. 12345 6789 RT0001" value={v.gstNumber} onChange={set("gstNumber")} />
        </FormField>
        <FormField label="Email">
          <input className={inputClass} value={v.email} onChange={set("email")} />
        </FormField>
        <FormField label="Phone">
          <input className={inputClass} value={v.phone} onChange={set("phone")} />
        </FormField>
        <FormField label="Website">
          <input className={inputClass} value={v.website} onChange={set("website")} />
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Number prefix">
            <input className={inputClass} value={v.numberPrefix} onChange={set("numberPrefix")} />
          </FormField>
          <FormField label="Days to pay">
            <input className={inputClass} type="number" min={0} max={365} value={v.defaultDueDays} onChange={set("defaultDueDays")} />
          </FormField>
        </div>
      </div>
      <p className="text-[11px] text-sand/40 -mt-2 mb-4">
        Next invoices are numbered {(v.numberPrefix || "GP").toUpperCase()}-{new Date().getFullYear()}-0001, -0002… New invoices are due{" "}
        {v.defaultDueDays} days after they are made.
      </p>
      <FormField label="Business address (shown under the business name)">
        <textarea className={inputClass} rows={2} value={v.address} onChange={set("address")} />
      </FormField>
      <FormField label="Notes (shown on every invoice)">
        <textarea className={inputClass} rows={2} value={v.notes} onChange={set("notes")} />
      </FormField>
      <FormField label="Payment terms">
        <textarea className={inputClass} rows={2} value={v.terms} onChange={set("terms")} />
      </FormField>

      {error && <p className="text-rose-300 text-sm mb-3">{error}</p>}
      <div className="flex gap-3 justify-end">
        <button type="button" onClick={onCancel} className="px-5 py-2.5 rounded-lg border border-sand/15 text-sand/70 text-sm">
          Cancel
        </button>
        <button type="button" disabled={saving} onClick={save} className="bg-signal text-ink font-medium text-sm px-5 py-2.5 rounded-lg disabled:opacity-50">
          {saving ? "Saving…" : "Save settings"}
        </button>
      </div>
    </div>
  );
}
