"use client";

// Admin > Settings > Tax & fee settings: which payment types get 5% GST and the 2% credit card fee.
// New invoices and payment links start from these and keep their own copy (checkboxes on the form),
// so a link or invoice already sent never changes its amount.
import { useEffect, useState } from "react";
import { PrimaryButton } from "@/components/admin/ui";
import {
  getPaymentCharges,
  getPaymentChargesHistory,
  savePaymentCharges,
  type ChargesChange,
} from "@/lib/admin/services/paymentSettings";
import { PAYMENT_TYPES, type ChargesByType, type PaymentType } from "@/lib/site/services/paymentSettings";

const LABELS: Record<PaymentType, [string, string]> = {
  shop: ["Shop orders", "Cart and Buy now on the website"],
  invoice: ["Invoices", "Pay now on invoices sent from Admin (new invoices; each invoice can change it)"],
  paymentLink: ["Payment links", "Links made in Admin > Payment Links (new links; each link can change it)"],
  inquiry: ["Inquiry payment links", "Price links emailed from Admin > Inquiries"],
  tier: ["Investment tier links", "Links emailed from Admin > Plan Tiers"],
  plan: ["Plans", "Business plans bought on the Investment page"],
};

const CHARGE_LABEL = { gst: "GST 5%", cardFee: "Card fee 2%" } as const;

const when = (iso: string) =>
  new Intl.DateTimeFormat("en-CA", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Edmonton" }).format(new Date(iso));

export default function PaymentChargesSettings() {
  const [charges, setCharges] = useState<ChargesByType | null>(null);
  const [saved, setSaved] = useState<string>("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  // Who changed what (null while loading, "error" if it could not be loaded)
  const [history, setHistory] = useState<ChargesChange[] | null | "error">(null);

  const loadHistory = () =>
    getPaymentChargesHistory()
      .then(setHistory)
      .catch(() => setHistory("error"));

  useEffect(() => {
    getPaymentCharges()
      .then((c) => {
        setCharges(c);
        setSaved(JSON.stringify(c));
      })
      .catch(() => setError("Could not load the tax & fee settings. Please refresh the page."));
    loadHistory();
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
      loadHistory();
    } catch (e: any) {
      setError(typeof e === "string" ? e : e?.message || "Could not save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const changed = !!charges && JSON.stringify(charges) !== saved;

  return (
    <section className="bg-sand/[0.04] border border-sand/10 rounded-xl p-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <h3 className="font-display text-lg font-semibold text-sand mb-1">Tax &amp; fee settings</h3>
        <p className="text-sand/50 text-sm font-body mb-5 leading-relaxed">
          Choose which payments get <strong className="text-sand/80">5% GST</strong> and the{" "}
          <strong className="text-sand/80">2% card processing fee</strong> (credit cards only). With the card fee off,
          customers don&apos;t choose debit or credit: every card is accepted with no fee. Changes apply to new
          payments only; links and invoices already sent keep their amounts.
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
                    <span className="text-sand block">{LABELS[t][0]}</span>
                    <span className="text-sand/40 text-xs">{LABELS[t][1]}</span>
                  </span>
                  {(["gst", "cardFee"] as const).map((k) => (
                    <label key={k} className="border-t border-sand/10 py-3 flex justify-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={charges[t][k]}
                        onChange={() => toggle(t, k)}
                        className="h-4 w-4 accent-[#02d683] cursor-pointer"
                        aria-label={`${LABELS[t][0]}: ${k === "gst" ? "GST 5%" : "Card fee 2%"}`}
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
      </div>

      {/* History: who changed which switch, newest first */}
      <aside className="lg:border-l lg:border-sand/10 lg:pl-6 font-body">
        <h4 className="font-display font-semibold text-sand mb-1">History</h4>
        <p className="text-sand/40 text-xs mb-4">Who changed what, newest first (Alberta time).</p>
        {history === null && <p className="text-sm text-sand/50 animate-pulse">Loading…</p>}
        {history === "error" && <p className="text-sm text-red-300">Could not load the history.</p>}
        {Array.isArray(history) && history.length === 0 && (
          <p className="text-sm text-sand/50">No changes yet. The settings are still the starting ones.</p>
        )}
        {Array.isArray(history) && history.length > 0 && (
          <ol className="space-y-4 max-h-[520px] overflow-y-auto pr-1">
            {history.map((h) => (
              <li key={h._id} className="border-l-2 border-signal/50 pl-3">
                <p className="text-sm text-sand">{h.changedBy?.name || h.changedBy?.email || "Unknown admin"}</p>
                <p className="text-[11px] text-sand/40 mb-1.5">{when(h.createdAt)}</p>
                <ul className="space-y-0.5">
                  {h.changes.map((c) => (
                    <li key={`${c.paymentType}-${c.charge}`} className="text-xs text-sand/70">
                      {LABELS[c.paymentType]?.[0] || c.paymentType}: {CHARGE_LABEL[c.charge]}{" "}
                      <span className={c.to ? "text-signal" : "text-red-300"}>{c.to ? "turned on" : "turned off"}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        )}
      </aside>
    </section>
  );
}
