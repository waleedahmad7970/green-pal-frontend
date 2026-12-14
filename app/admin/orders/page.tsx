"use client";

import { useTableSort, SortTh, type SortAccessors } from "@/components/admin/sort";

import { useEffect, useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/admin/constants/orderStatus";
// FIXED: Alias the imported function to match what your code expects
import { fetchLocations as listLocations } from "@/lib/admin/services/locations";
import type { Location } from "@/lib/admin/types";
import {
  PageHeader,
  PrimaryButton,
  AdminModal,
  FormField,
  inputClass,
  StatCard,
} from "@/components/admin/ui";
import { useOrderStore } from "@/lib/admin/slices/useOrderStore";

type OrderKind = "product" | "tier" | "plan";

// Same rule as the reports: orderType 'product' = product, 'tier' = investment tier,
// everything else = plan
const getType = (o: any): OrderKind =>
  o.orderType === "product" ? "product" : o.orderType === "tier" ? "tier" : "plan";

const typeLabel: Record<OrderKind, string> = {
  product: "Product",
  tier: "Tier",
  plan: "Plan",
};

const typeClass: Record<OrderKind, string> = {
  product: "text-sky-400 bg-sky-400/10",
  tier: "text-emerald-400 bg-emerald-400/10",
  plan: "text-violet-400 bg-violet-400/10",
};

const OrderSchema = Yup.object().shape({
  customerName: Yup.string().required("Required"),
  customerEmail: Yup.string().email("Invalid email").required("Required"),
  locationId: Yup.string().required("Required"),
  item: Yup.string().required("Required"),
  total: Yup.number().positive("Must be positive").required("Required"),
  status: Yup.string().required("Required"),
});

const orderSort: SortAccessors<any> = {
  id: (o) => o?._id?.slice(-6),
  customer: (o) => o.customerName,
  item: (o) => o.item,
  type: (o) => getType(o),
  total: (o) => o.total ?? 0,
  payment: (o) => (o.isPaid ? 1 : 0),
  date: (o) => new Date(o.createdAt).getTime(),
  status: (o) => o.status,
};

export default function AdminOrdersPage() {
  const { orders, loading, fetchOrders, addOrder, changeOrderStatus } = useOrderStore();
  const [locations, setLocations] = useState<Location[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState<"all" | OrderKind>("all");

  useEffect(() => {
    fetchOrders();
    listLocations().then(setLocations).catch(console.error);
  }, [fetchOrders]);

  const handleCreate = async (values: any, { resetForm }: any) => {
    await addOrder({
      customerName: values.customerName,
      customerEmail: values.customerEmail,
      locationId: values.locationId,
      item: values.item,
      total: parseFloat(values.total) || 0,
      status: values.status,
    });
    setModalOpen(false);
    resetForm();
  };

  const productCount = orders.filter((o) => getType(o) === "product").length;
  const tierCount = orders.filter((o) => getType(o) === "tier").length;
  const planCount = orders.length - productCount - tierCount;

  const filteredOrders = orders.filter(
    (o) => typeFilter === "all" || getType(o) === typeFilter
  );
  const { sorted: sortedOrders, sort, toggle } = useTableSort(filteredOrders, orderSort);

  // Summary cards; they follow the "Show" filter
  const cad = (n: number) => `$${n.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const paid = filteredOrders.filter((o) => o.isPaid && o.status !== "cancelled");
  const paidTotal = paid.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
  const unpaidCount = filteredOrders.filter((o) => !o.isPaid && o.status !== "cancelled").length;
  const openCount = filteredOrders.filter((o) => o.status === "pending" || o.status === "processing").length;
  const doneCount = filteredOrders.filter((o) => o.status === "completed").length;
  const cancelledCount = filteredOrders.filter((o) => o.status === "cancelled").length;

  return (
    <div>
      <PageHeader
        title="Orders"
        description="Every rental, charging session, and utility device order."
      />

      {!(loading && orders.length === 0) && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard label="All orders" value={String(filteredOrders.length)} delta={`${paid.length} paid`} />
          <StatCard label="Paid revenue (CAD)" value={cad(paidTotal)} delta={unpaidCount ? `${unpaidCount} unpaid` : undefined} />
          <StatCard label="Pending / processing" value={String(openCount)} />
          <StatCard label="Completed" value={String(doneCount)} delta={cancelledCount ? `${cancelledCount} cancelled` : undefined} />
        </div>
      )}

      {/* Type filter */}
      <div className="flex items-center gap-3 mb-4">
        <label className="text-sm text-sand/60 font-body">Show</label>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as "all" | OrderKind)}
          className="bg-sand/[0.04] border border-sand/10 rounded-lg px-3 py-2 text-sand text-sm outline-none cursor-pointer"
        >
          <option value="all" className="bg-ink">All orders ({orders.length})</option>
          <option value="product" className="bg-ink">Product orders ({productCount})</option>
          <option value="tier" className="bg-ink">Tier orders ({tierCount})</option>
          <option value="plan" className="bg-ink">Plan orders ({planCount})</option>
        </select>
      </div>

      {loading && orders.length === 0 ? (
        <p className="text-sand/40 font-body text-sm">Loading orders…</p>
      ) : (
        <div className="bg-sand/[0.04] border border-sand/10 rounded-xl overflow-x-auto">
          <table className="w-full text-sm font-body">
            <thead>
              <tr className="text-left text-sand/40 border-b border-sand/10">
                <SortTh label="Order ID" sortKey="id" sort={sort} onSort={toggle} />
                <SortTh label="Customer" sortKey="customer" sort={sort} onSort={toggle} />
                <SortTh label="Item" sortKey="item" sort={sort} onSort={toggle} />
                <SortTh label="Type" sortKey="type" sort={sort} onSort={toggle} />
                <SortTh label="Total" sortKey="total" sort={sort} onSort={toggle} />
                <SortTh label="Payment" sortKey="payment" sort={sort} onSort={toggle} />
                <SortTh label="Date" sortKey="date" sort={sort} onSort={toggle} />
                <SortTh label="Status" sortKey="status" sort={sort} onSort={toggle} />
              </tr>
            </thead>
            <tbody>
              {sortedOrders.map((o) => {
                const orderId = o?._id;
                const type = getType(o);
                const locked = !!o?.paymentDetails?.stripeSessionId;
                return (
                  <tr key={orderId} className="border-b border-sand/5 last:border-0">
                    <td className="p-4 text-sand/70 font-mono text-xs">{orderId.slice(-6)}</td>
                    <td className="p-4 text-sand">
                      {o.customerName}
                      <div className="text-sand/40 text-xs">{o.customerEmail}</div>
                    </td>
                    <td className="p-4 text-sand/70">{o.item}</td>
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full ${typeClass[type]}`}
                      >
                        {typeLabel[type]}
                      </span>
                    </td>
                    <td className="p-4 text-sand/70">${(o.total ?? 0).toFixed(2)}</td>
                    <td className="p-4">
                      {o.isPaid ? (
                        <span className="inline-flex items-center text-xs font-medium text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full">
                          Paid {o.paymentDetails?.last4 ? `(••• ${o.paymentDetails.last4})` : ""}
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-xs font-medium text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full">
                          Unpaid
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-sand/50 text-xs">
                      {new Date(o.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      {locked ? (
                        <span className="text-xs capitalize px-2.5 py-1 rounded-full border border-sand/15 text-sand/80">
                          {o.status}
                        </span>
                      ) : (
                        <select
                          value={o.status}
                          onChange={(e) => changeOrderStatus(orderId, e.target.value as OrderStatus)}
                          className="bg-transparent text-xs font-body border border-sand/15 rounded-full px-2.5 py-1 outline-none cursor-pointer"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s} className="bg-ink">{s}</option>
                          ))}
                        </select>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredOrders.length === 0 && (
            <p className="p-6 text-center text-sand/40 text-sm font-body">No orders found.</p>
          )}
        </div>
      )}
    </div>
  );
}