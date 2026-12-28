"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAdminAuth } from "@/lib/admin/auth";
import { fetchMyOrders, type MyOrder } from "@/lib/site/services/orderService";

const money = (n: number) =>
  `$${Number(n || 0).toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const statusStyles: Record<MyOrder["status"], { label: string; cls: string; hint: string }> = {
  pending: { label: "Order received", cls: "text-amber-500 bg-amber-500/10", hint: "We have your order and will start on it shortly." },
  processing: { label: "Processing", cls: "text-blue-500 bg-blue-500/10", hint: "Your order is being prepared." },
  completed: { label: "Completed", cls: "text-emerald-600 bg-emerald-500/10", hint: "Your order is complete." },
  cancelled: { label: "Cancelled", cls: "text-red-500 bg-red-500/10", hint: "This order was cancelled." },
};

const steps = ["Order received", "Processing", "Completed"];
const stepIndex: Record<string, number> = { pending: 0, processing: 1, completed: 2 };

function Tracker({ status }: { status: MyOrder["status"] }) {
  if (status === "cancelled") return null;
  const current = stepIndex[status] ?? 0;
  return (
    <ol className="flex items-center gap-2 mt-5" aria-label="Order progress">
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

function formatAddress(a: any): string {
  if (!a) return "";
  return [a.line1, a.line2, [a.city, a.state].filter(Boolean).join(", "), a.postal_code, a.country]
    .filter(Boolean)
    .join(" · ");
}

export default function MyOrdersPage() {
  const { isAuthed } = useAdminAuth();
  const [mounted, setMounted] = useState(false);
  const [orders, setOrders] = useState<MyOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted) return;
    if (!isAuthed) {
      setLoading(false);
      return;
    }
    (async () => {
      try {
        setOrders(await fetchMyOrders());
      } catch (err) {
        console.error("Failed to load orders:", err);
        setError("Could not load your orders. Please try again.");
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
            <h1 className="font-display font-bold text-3xl">My Orders</h1>
            <p className="font-body text-sm text-muted mt-1">Track your purchases and see their status.</p>
          </div>
          <Link href="/inquiries" className="font-body text-sm text-muted hover:text-[#02d683] shrink-0">
            My Inquiries →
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
            <p className="font-body text-sm text-muted mb-4">Please sign in to see your orders.</p>
            <Link
              href={`/login?redirect=${encodeURIComponent("/orders")}`}
              className="inline-block px-6 py-3 rounded-full bg-[#02d683] text-ink font-display font-bold text-sm"
            >
              Sign in
            </Link>
          </div>
        ) : error ? (
          <p className="font-body text-sm text-red-500">{error}</p>
        ) : orders.length === 0 ? (
          <div className="bg-card border line-rule rounded-2xl p-10 text-center">
            <p className="font-display font-bold text-lg mb-1">No orders yet</p>
            <p className="font-body text-sm text-muted mb-5">When you buy a product, it will show up here.</p>
            <Link
              href="/products"
              className="inline-block px-6 py-3 rounded-full bg-[#02d683] text-ink font-display font-bold text-sm"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <ul className="space-y-5">
            {orders.map((o) => {
              const s = statusStyles[o.status] ?? statusStyles.pending;
              const lines: NonNullable<MyOrder["items"]> =
                o.items && o.items.length > 0
                  ? o.items
                  : [{ name: o.item, quantity: o.quantity, unitPrice: o.quantity ? o.total / o.quantity : o.total }];
              const addr = formatAddress(o.shipping?.address);
              const card = o.paymentDetails?.last4
                ? `${(o.paymentDetails.cardBrand || "Card").replace(/^./, (c) => c.toUpperCase())} ending ${o.paymentDetails.last4}`
                : "";

              return (
                <li key={o._id} className="bg-card border line-rule rounded-2xl overflow-hidden">
                  <div className="flex items-start justify-between gap-4 p-5 border-b line-rule">
                    <div className="min-w-0">
                      <p className="font-display font-bold text-base">Order #{o._id.slice(-6).toUpperCase()}</p>
                      <p className="font-body text-xs text-muted mt-0.5">
                        Placed {new Date(o.createdAt).toLocaleDateString("en-CA", { year: "numeric", month: "short", day: "numeric" })}
                      </p>
                    </div>
                    <span className={`shrink-0 text-xs font-semibold px-3 py-1 rounded-full ${s.cls}`}>{s.label}</span>
                  </div>

                  <div className="p-5">
                    <ul className="divide-y line-rule">
                      {lines.map((l, i) => (
                        <li key={i} className="py-2.5 first:pt-0 last:pb-0">
                          <div className="flex items-center justify-between gap-4">
                            <div className="min-w-0">
                              <p className="font-body text-sm truncate">{l.name || "Greenpal Product"}</p>
                              {(l.model || l.color) && (
                                <p className="font-body text-xs text-muted">
                                  {[l.model && `Model ${l.model}`, l.color && `Color: ${l.color}`].filter(Boolean).join(" · ")}
                                </p>
                              )}
                            </div>
                            <p className="font-body text-sm text-muted shrink-0">
                              {l.quantity ?? 1} × {money(l.unitPrice ?? 0)}
                            </p>
                          </div>
                          {l.installationTotal ? (
                            <div className="flex items-center justify-between gap-4 mt-1">
                              <p className="font-body text-xs text-muted">+ Installation service</p>
                              <p className="font-body text-xs text-muted shrink-0">
                                {money(l.installationTotal)}
                              </p>
                            </div>
                          ) : null}
                        </li>
                      ))}
                    </ul>

                    {o.shippingFee ? (
                      <div className="flex items-center justify-between gap-4 border-t line-rule mt-3 pt-3">
                        <p className="font-body text-sm">
                          Delivery <span className="text-xs text-muted">· Canada Post</span>
                        </p>
                        <p className="font-body text-sm text-muted shrink-0">{money(o.shippingFee)}</p>
                      </div>
                    ) : null}

                    {o.processingFee ? (
                      <div className="flex items-center justify-between gap-4 border-t line-rule mt-3 pt-3">
                        <p className="font-body text-sm">Card processing fee (2%)</p>
                        <p className="font-body text-sm text-muted shrink-0">{money(o.processingFee)}</p>
                      </div>
                    ) : null}

                    {o.gst ? (
                      <div className="flex items-center justify-between gap-4 border-t line-rule mt-3 pt-3">
                        <p className="font-body text-sm">GST (5%)</p>
                        <p className="font-body text-sm text-muted shrink-0">{money(o.gst)}</p>
                      </div>
                    ) : null}

                    <div className="flex items-baseline justify-between border-t line-rule mt-4 pt-4">
                      <span className="font-display font-bold">Total paid (CAD)</span>
                      <span className="font-display font-extrabold text-xl">{money(o.total)}</span>
                    </div>

                    <Tracker status={o.status} />
                    <p className="font-body text-xs text-muted mt-3">{s.hint}</p>

                    {(addr || card) && (
                      <div className="mt-5 pt-4 border-t line-rule grid sm:grid-cols-2 gap-4 font-body text-xs text-muted">
                        {addr && (
                          <div>
                            <p className="uppercase tracking-wider font-semibold mb-1">Delivery to</p>
                            {o.shipping?.name && <p className="text-ink dark:text-sand">{o.shipping.name}</p>}
                            <p>{addr}</p>
                          </div>
                        )}
                        {card && (
                          <div>
                            <p className="uppercase tracking-wider font-semibold mb-1">Payment</p>
                            <p className="text-ink dark:text-sand">{card}</p>
                          </div>
                        )}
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
