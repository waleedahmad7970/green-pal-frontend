"use client";

// Admin > Settings > Tax & fee settings: which payment types get 5% GST and the 2% credit card fee.
// New invoices and payment links start from these and keep their own copy (checkboxes on the form),
// so a link or invoice already sent never changes its amount.
import { useEffect, useState } from "react";
import { PrimaryButton } from "@/components/admin/ui";
import { getPaymentCharges, savePaymentCharges } from "@/lib/admin/services/paymentSettings";
import { PAYMENT_TYPES, type ChargesByType, type PaymentType } from "@/lib/site/services/paymentSettings";

export const PAYMENT_TYPE_LABELS: Record<PaymentType, [string, string]> = {
  shop: ["Shop orders", "Cart and Buy now on the website"],
  invoice: ["Invoices", "Pay now on invoices sent from Admin (new invoices; each invoice can change it)"],
  paymentLink: ["Payment links", "Links made in Admin > Payment Links (new links; each link can change it)"],
  inquiry: ["Inquiry payment links", "Price links emailed from Admin > Inquiries"],
  tier: ["Investment tier links", "Links emailed from Admin > Plan Tiers"],
  plan: ["Plans", "Business plans bought on the Investment page"],
};

export const CHARGE_LABELS = { gst: "GST 5%", cardFee: "Card fee 2%" } as const;

/** onSaved: called after a save went through (the History column reloads) */
export default function PaymentChargesSettings({ onSaved }: { onSaved?: () => void }) {
  const [charges, setCharges] = useState<ChargesByType | null>(null);
  const [saved, setSaved] = useState<string>("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getPaymentCharges()
      .then((c) => {
        setCharges(c);
        setSaved(JSON.stringify(c));
      })
      .catch(() => setError("Could not load the tax & fee settings. Please refresh the page."));
  }, []);

  const toggle = (t: PaymentType, k: "gst" | "cardFee") =>
    setCharges((c) => (c ? { ...c, [t]: { ...c[t], [k]: !c[t][k] } } : c));

  const save = async () => {
    if (!charges) return;
    setSaving(true);
    setError("");
    try {
      const next = await savePaymentCharges(charges);
      setCharges(next);
      setSaved(JSON.stringify(next));
      onSaved?.();
    } catch (e: any) {
      setError(typeof e === "string" ? e : e?.message || "Could not save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const changed = !!charges && JSON.stringify(charges) !== saved;

  return (
    <section className="bg-sand/[0.04] border border-sand/10 rounded-xl p-6">
      <h3 className="font-display text-lg font-semibold text-sand mb-1">Tax &amp; fee settings</h3>
      <p className="text-sand/50 text-sm font-body mb-5 leading-relaxed">
        Choose which payments get <strong className="text-sand/80">5% GST</strong> and the{" "}
        <strong className="text-sand/80">2% card processing fee</strong> (credit cards only). With the card fee off,
        customers don&apos;t choose debit or credit: every card is accepted with no fee. Changes apply to new payments
        only; links and invoices already sent keep their amounts.
      </p>

      {!charges && !error && <p className="font-body text-sm text-sand/50 animate-pulse">Loading…</p>}

      {charges && (
        <div className="font-body text-sm">
          <div className="grid grid-cols-[1fr_auto_auto] gap-x-6 gap-y-0 items-center">
            <span className="text-sand/40 text-xs uppercase tracking-wider pb-2">Payment type</span>
            <span className="text-sand/40 text-xs uppercase tracking-wider pb-2 text-center">GST 5%</span>
            <span className="text-sand/40 text-xs uppercase tracking-wider pb-2 text-center">Card fee 2%</span>
            {PAYMENT_TYPES.map((t) => (
              <div key={t} className="contents">
                <span className="border-t border-sand/10 py-3 pr-2">
                  <span className="text-sand block">{PAYMENT_TYPE_LABELS[t][0]}</span>
                  <span className="text-sand/40 text-xs">{PAYMENT_TYPE_LABELS[t][1]}</span>
                </span>
                {(["gst", "cardFee"] as const).map((k) => (
                  <label key={k} className="border-t border-sand/10 py-3 flex justify-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={charges[t][k]}
                      onChange={() => toggle(t, k)}
                      className="h-4 w-4 accent-[#02d683] cursor-pointer"
                      aria-label={`${PAYMENT_TYPE_LABELS[t][0]}: ${CHARGE_LABELS[k]}`}
                    />
                  </label>
                ))}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-4 mt-5">
            <PrimaryButton onClick={save} disabled={!changed || saving}>
              {saving ? "Saving…" : "Save tax & fee settings"}
            </PrimaryButton>
            {!changed && saved && <span className="text-sand/40 text-xs">All changes saved</span>}
          </div>
        </div>
      )}
      {error && <p className="font-body text-sm text-red-300 mt-3">{error}</p>}
    </section>
  );
}
