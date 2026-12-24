"use client";

// Admin > Settings, right column: who changed which Tax & fee switch, and when (newest first).
import { useEffect, useState } from "react";
import { getPaymentChargesHistory, type ChargesChange } from "@/lib/admin/services/paymentSettings";
import { CHARGE_LABELS, PAYMENT_TYPE_LABELS } from "@/components/admin/PaymentChargesSettings";

const when = (iso: string) =>
  new Intl.DateTimeFormat("en-CA", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Edmonton" }).format(new Date(iso));

/** refreshKey: change it to load the history again (after a save) */
export default function ChargesHistory({ refreshKey = 0 }: { refreshKey?: number }) {
  // null while loading, "error" if it could not be loaded
  const [history, setHistory] = useState<ChargesChange[] | null | "error">(null);

  useEffect(() => {
    let gone = false;
    getPaymentChargesHistory()
      .then((h) => !gone && setHistory(h))
      .catch(() => !gone && setHistory("error"));
    return () => {
      gone = true;
    };
  }, [refreshKey]);

  return (
    <div className="bg-sand/[0.04] border border-sand/10 rounded-xl p-6 font-body flex flex-col h-full max-h-[600px] lg:max-h-none">
      <h3 className="font-display text-lg font-semibold text-sand mb-1">History</h3>
      <p className="text-sand/40 text-xs mb-5">Changes to the Tax &amp; fee settings: who, what and when (Alberta time), newest first.</p>

      {history === null && <p className="text-sm text-sand/50 animate-pulse">Loading…</p>}
      {history === "error" && <p className="text-sm text-red-300">Could not load the history right now. Please refresh the page.</p>}
      {Array.isArray(history) && history.length === 0 && (
        <p className="text-sm text-sand/50">No changes yet. The settings are still the starting ones.</p>
      )}
      {Array.isArray(history) && history.length > 0 && (
        <ol className="admin-scroll space-y-5 overflow-y-auto pr-2 flex-1 min-h-0">
          {history.map((h) => (
            <li key={h._id} className="border-l-2 border-signal/50 pl-3">
              <p className="text-sm text-sand">{h.changedBy?.name || h.changedBy?.email || "Unknown admin"}</p>
              <p className="text-[11px] text-sand/40 mb-1.5">{when(h.createdAt)}</p>
              <ul className="space-y-0.5">
                {h.changes.map((c) => (
                  <li key={`${c.paymentType}-${c.charge}`} className="text-xs text-sand/70">
                    {PAYMENT_TYPE_LABELS[c.paymentType]?.[0] || c.paymentType}: {CHARGE_LABELS[c.charge]}{" "}
                    <span className={c.to ? "text-signal" : "text-red-300"}>{c.to ? "turned on" : "turned off"}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
