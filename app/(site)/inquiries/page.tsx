"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAdminAuth } from "@/lib/admin/auth";
import { fetchMyInquiries, Inquiry } from "@/lib/site/services/inquiryService";

const statusStyles: Record<Inquiry["status"], { label: string; cls: string; hint: string }> = {
  pending: { label: "Pending", cls: "text-amber-500 bg-amber-500/10", hint: "We received your inquiry and will get back to you soon." },
  meeting_scheduled: { label: "Meeting scheduled", cls: "text-blue-500 bg-blue-500/10", hint: "A meeting is arranged. Check your email for details." },
  link_sent: { label: "Payment link sent", cls: "text-[#02d683] bg-[#02d683]/10", hint: "Your payment link is ready. Pay below to confirm your order." },
  completed: { label: "Completed", cls: "text-emerald-600 bg-emerald-500/10", hint: "Paid. Thank you! You can see it under My Orders." },
  cancelled: { label: "Cancelled", cls: "text-red-500 bg-red-500/10", hint: "This inquiry was closed. You can send a new one any time." },
};

const steps = ["Received", "Meeting", "Payment link", "Paid"];
// How far along each status is (index into steps)
const stepIndex: Record<string, number> = { pending: 0, meeting_scheduled: 1, link_sent: 2, completed: 3 };

// Two links (debit: no fee, credit: + 2%) unless the card fee was off when the link was sent
const hasCardChoice = (q: Inquiry) => !!q.debitCheckoutUrl && q.debitCheckoutUrl !== q.checkoutUrl;

function Tracker({ status }: { status: Inquiry["status"] }) {
  if (status === "cancelled") return null;
  const current = stepIndex[status] ?? 0;
  return (
    <ol className="flex items-center gap-2 mt-5" aria-label="Inquiry progress">
      {steps.map((label, i) => {
        const done = i <= current;
        return (
          <li key={label} className="flex-1 min-w-0">
            <div className={`h-1.5 rounded-full ${done ? "bg-[#02d683]" : "bg-black/10 dark:bg-white/15"}`} />
            <p className={`font-body text-[11px] mt-1.5 truncate ${done ? "text-ink dark:text-sand font-semibold" : "text-muted"}`}>
              {label}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

export default function MyInquiriesPage() {
  const { isAuthed } = useAdminAuth();
  const [mounted, setMounted] = useState(false);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted || !isAuthed) {
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const list = await fetchMyInquiries();
        setInquiries(list);
      } catch (err) {
        console.error("Failed to load inquiries:", err);
        setError("Could not load your inquiries. Please try again.");
      } finally {
        setLoading(false);
      }
    })();
  }, [mounted, isAuthed]);

  return (
    <main className="min-h-screen bg-surface pt-28 pb-16">
      <div className="container-edit max-w-3xl">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display font-bold text-3xl">My Inquiries</h1>
            <p className="font-body text-sm text-muted mt-1">
              Track your inquiries and pay once we send your payment link.
            </p>
          </div>
          <Link href="/orders" className="font-body text-sm text-muted hover:text-[#02d683] shrink-0">
            My Orders →
          </Link>
        </div>

        {!mounted || loading ? (
          <div className="space-y-4">
            {[0, 1].map((i) => (
              <div key={i} className="bg-card border line-rule rounded-2xl p-6 animate-pulse">
                <div className="h-4 w-1/3 rounded bg-black/10 dark:bg-white/10 mb-3" />
                <div className="h-3 w-1/2 rounded bg-black/10 dark:bg-white/10" />
              </div>
            ))}
          </div>
        ) : !isAuthed ? (
          <div className="bg-card border line-rule rounded-2xl p-8 text-center">
            <p className="font-body text-sm text-muted mb-4">Please sign in to see your inquiries.</p>
            <Link
              href={`/login?redirect=${encodeURIComponent("/inquiries")}`}
              className="inline-block px-6 py-3 rounded-full bg-[#02d683] text-ink font-display font-bold text-sm"
            >
              Sign in
            </Link>
          </div>
        ) : error ? (
          <p className="font-body text-sm text-red-500">{error}</p>
        ) : inquiries.length === 0 ? (
          <div className="bg-card border line-rule rounded-2xl p-10 text-center">
            <p className="font-display font-bold text-lg mb-1">No inquiries yet</p>
            <p className="font-body text-sm text-muted mb-5">When you send an inquiry, you can follow it here.</p>
            <Link
              href="/products"
              className="inline-block px-6 py-3 rounded-full bg-[#02d683] text-ink font-display font-bold text-sm"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <ul className="space-y-5">
            {inquiries.map((q) => {
              const s = statusStyles[q.status] ?? statusStyles.pending;
              const isTier = !!q.planTier;
              // Product or plan tier name, whether populated or only stored as text
              const name =
                (isTier
                  ? typeof q.planTier === "object"
                    ? q.planTier?.name
                    : ""
                  : typeof q.product === "object" && q.product !== null
                    ? q.product.name || q.product.productName
                    : "") ||
                q.productName ||
                "Inquiry";

              return (
                <li key={q._id} className="bg-card border line-rule rounded-2xl overflow-hidden">
                  <div className="flex items-start justify-between gap-4 p-5 border-b line-rule">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h2 className="font-display font-bold text-base truncate">{name}</h2>
                        {isTier && (
                          <span className="text-[10px] uppercase tracking-wider bg-[#02d683] text-ink px-1.5 py-0.5 rounded font-bold shrink-0">
                            Plan
                          </span>
                        )}
                      </div>
                      <p className="font-body text-xs text-muted mt-0.5">
                        Ref #{q._id.slice(-6).toUpperCase()} ·{" "}
                        {new Date(q.createdAt).toLocaleDateString("en-CA", { year: "numeric", month: "short", day: "numeric" })}
                      </p>
                    </div>
                    <span className={`shrink-0 text-xs font-semibold px-3 py-1 rounded-full ${s.cls}`}>{s.label}</span>
                  </div>

                  <div className="p-5">
                    <p className="font-body text-sm text-muted whitespace-pre-wrap bg-black/[0.03] dark:bg-white/[0.04] rounded-xl p-3">
                      {q.message}
                    </p>

                    <Tracker status={q.status} />
                    <p className="font-body text-xs text-muted mt-3">{s.hint}</p>

                    {q.status === "link_sent" && q.checkoutUrl && (
                      <div className="mt-5 pt-4 border-t line-rule flex items-center justify-between gap-4 flex-wrap">
                        <div>
                          {q.customPrice ? (
                            <p className="font-display font-bold text-lg">
                              {`$${(q.customPrice / 100).toFixed(2)} CAD`}
                              {q.applyGst !== false && <span className="font-body font-normal text-xs text-muted"> + GST</span>}
                            </p>
                          ) : null}
                          {hasCardChoice(q) && (
                            <p className="font-body text-xs text-muted">Debit card: no fee. Credit card: + 2% card processing fee.</p>
                          )}
                          <p className="font-body text-xs text-muted">
                            The link is valid for 24 hours. If it has expired,{" "}
                            <Link href="/contact" className="underline">
                              contact us
                            </Link>
                            .
                          </p>
                        </div>
                        {hasCardChoice(q) ? (
                          <div className="flex gap-2 flex-wrap">
                            <a
                              href={q.debitCheckoutUrl}
                              className="shrink-0 px-5 py-3 rounded-full bg-[#02d683] text-ink font-display font-bold text-sm hover:bg-[#02bc73] transition-colors"
                            >
                              Pay by debit card
                            </a>
                            <a
                              href={q.checkoutUrl}
                              className="shrink-0 px-5 py-3 rounded-full border line-rule font-display font-bold text-sm hover:border-[#02d683] transition-colors"
                            >
                              Pay by credit card
                            </a>
                          </div>
                        ) : (
                          <a
                            href={q.checkoutUrl}
                            className="shrink-0 px-6 py-3 rounded-full bg-[#02d683] text-ink font-display font-bold text-sm hover:bg-[#02bc73] transition-colors"
                          >
                            Pay Now
                          </a>
                        )}
                      </div>
                    )}

                    {q.status === "completed" && (
                      <div className="mt-5 pt-4 border-t line-rule">
                        <Link href="/orders" className="text-[#02d683] font-display font-bold text-sm hover:underline">
                          View your order →
                        </Link>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </main>
  );
}
