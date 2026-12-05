import { useState } from "react";
import { Link } from "react-router-dom";
import AdminShell from "./AdminShell";
import { useAdmin } from "./useAdmin";
import { useToast } from "../components/ui/Toast";
import { codLabel, rupees, weight } from "../lib/format";
import { card, input, primaryButton, secondaryButton } from "../lib/ui";
import { useAdminData, useListParams, useValidPage } from "./hooks";
import { ErrorNote, Pagination, RefreshButton, SearchBox } from "./widgets";

const STATUS = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PROCESSING: "Being prepared",
  READY_FOR_DELIVERY: "Ready",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

/* Must match the transitions the backend allows */
const NEXT = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["READY_FOR_DELIVERY", "CANCELLED"],
  READY_FOR_DELIVERY: ["OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"],
  OUT_FOR_DELIVERY: ["DELIVERED", "CANCELLED"],
};

const actionLabel = (status, pickup) =>
  ({
    CONFIRMED: "Confirm order",
    PROCESSING: "Start preparing",
    READY_FOR_DELIVERY: "Mark ready",
    OUT_FOR_DELIVERY: "Out for delivery",
    DELIVERED: pickup ? "Mark picked up" : "Mark delivered",
    CANCELLED: "Cancel order",
  })[status];

const PAGE_SIZE = 10;
const REFRESH_MS = 60000;

export default function OrderManagement() {
  const admin = useAdmin();
  const showToast = useToast();
  const { page, get, update } = useListParams();
  const status = STATUS[get("status")] ? get("status") : "";
  const search = get("search");
  const query = new URLSearchParams({ page, limit: PAGE_SIZE, ...(status ? { status } : {}), ...(search ? { search } : {}) });
  const { data: orders, pagination, error, loading, updatedAt, reload, setError } = useAdminData(admin, `/admin/orders?${query}`, { refreshMs: REFRESH_MS });
  useValidPage(page, pagination, update);
  const [busyId, setBusyId] = useState("");
  const start = ((pagination?.page || 1) - 1) * PAGE_SIZE;

  const changeStatus = async (order, next) => {
    let notes = "";
    if (next === "CANCELLED") {
      const refunds = order.paymentMethod === "RAZORPAY" && order.paymentStatus === "PAID";
      const warning = refunds ? ` The payment of ${rupees(order.totalAmount)} will be refunded.` : "";
      const reason = window.prompt(`Cancel order ${order.orderNumber}?${warning} Reason (optional):`, "");
      if (reason === null) return;
      notes = reason.trim();
    }
    setBusyId(order.id);
    try {
      await admin.request(`/admin/orders/${order.id}/status`, {
        method: "PATCH",
        body: { status: next, ...(notes ? { notes } : {}) },
      });
      showToast(`${order.orderNumber}: ${STATUS[next]}`);
      await reload();
    } catch (err) {
      await reload();
      setError(err.message);
    } finally {
      setBusyId("");
    }
  };

  return (
    <AdminShell title="Orders" admin={admin} actions={<RefreshButton onClick={reload} loading={loading} updatedAt={updatedAt} />}>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <select value={status} aria-label="Filter by status" onChange={(e) => update({ status: e.target.value, page: 1 })} className={`${input} sm:!w-52`}>
          <option value="">All orders</option>
          {Object.entries(STATUS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <SearchBox value={search} onSearch={(value) => update({ search: value, page: 1 })} placeholder="Order no, name, phone or email" label="Search orders" />
        <span className="text-xs text-text-light">Updates every minute.</span>
      </div>

      <ErrorNote>{error}</ErrorNote>

      {!orders ? (
        !error && <p className="text-text-light">Loading orders...</p>
      ) : orders.length === 0 ? (
        <p className={`${card} text-center text-text-light`}>No orders found.</p>
      ) : (
        <ul className="space-y-4">
          {orders.map((order, i) => (
            <OrderCard key={order.id} number={start + i + 1} order={order} busy={busyId === order.id} onChange={changeStatus} />
          ))}
        </ul>
      )}

      <Pagination pagination={pagination} onPage={(n) => update({ page: n })} />
    </AdminShell>
  );
}

function OrderCard({ number, order, busy, onChange }) {
  const pickup = order.orderType === "PICKUP";
  const address = order.addressSnapshot;
  const phone = address?.phone || order.user?.phone;
  // An online order cannot move forward until it is paid
  const awaitingPayment = order.paymentMethod === "RAZORPAY" && order.paymentStatus !== "PAID";
  const actions = (NEXT[order.orderStatus] || []).filter(
    (s) => !(pickup && s === "OUT_FOR_DELIVERY") && !(awaitingPayment && s !== "CANCELLED")
  );

  return (
    <li className={card}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-bold text-cocoa">
            <span className="mr-2 text-sm font-semibold text-text-light">#{number}</span>
            {order.orderNumber}
          </p>
          <p className="text-xs text-text-light">{new Date(order.createdAt).toLocaleString("en-IN")}</p>
        </div>
        <span className="rounded-full bg-[#FBEEDD] px-3 py-1 text-xs font-bold text-[#6B3012]">
          {STATUS[order.orderStatus] || order.orderStatus}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
        <div className="min-w-0 space-y-1 break-words">
          <p className="font-bold text-cocoa">{address?.fullName || order.user?.name}</p>
          {order.user && (
            <p>
              <Link to={`/admin/customers/${order.user.id}`} className="text-xs font-bold text-chocolate underline">
                Customer details
              </Link>
            </p>
          )}
          {phone && (
            <p>
              <a href={`tel:${phone}`} className="font-semibold text-chocolate">{phone}</a>
            </p>
          )}
          <p className="break-all text-text-light">{order.user?.email}</p>
          <p>
            <strong>{pickup ? "Pickup from shop" : "Home delivery"}</strong>
            {order.deliveryDate ? ` on ${new Date(`${order.deliveryDate}T00:00`).toLocaleDateString("en-IN")}` : ""}
          </p>
          {!pickup && address && (
            <p>{[address.addressLine, address.landmark, address.city, address.state, address.pincode].filter(Boolean).join(", ")}</p>
          )}
          {order.customerNote && <p className="rounded-lg bg-amber-50 p-2">Note: {order.customerNote}</p>}
          {order.cancellationReason && <p className="text-red-700">Cancel reason: {order.cancellationReason}</p>}
        </div>

        <div>
          <ul className="space-y-1">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-3">
                <span>
                  {item.productName}
                  {item.weightGrams ? ` (${weight(item.weightGrams)})` : ""} × {item.quantity}
                </span>
                <span>{rupees(item.subtotal)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-2 space-y-1 border-t border-bakery pt-2">
            {Number(order.discountAmount) > 0 && <p className="flex justify-between"><span>Discount</span><span>- {rupees(order.discountAmount)}</span></p>}
            {Number(order.deliveryCharge) > 0 && <p className="flex justify-between"><span>Delivery</span><span>{rupees(order.deliveryCharge)}</span></p>}
            {Number(order.taxAmount) > 0 && <p className="flex justify-between"><span>Tax</span><span>{rupees(order.taxAmount)}</span></p>}
            <p className="flex justify-between text-base font-bold text-cocoa"><span>Total</span><span>{rupees(order.totalAmount)}</span></p>
            <p className="text-xs text-text-light">
              {order.paymentMethod === "COD" ? codLabel(order.orderType) : "Online"} · Payment {order.paymentStatus.toLowerCase()}
            </p>
          </div>
        </div>
      </div>

      {awaitingPayment && actions.length > 0 && (
        <p className="mt-3 text-sm font-semibold text-amber-700">Waiting for online payment.</p>
      )}

      {actions.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-3 border-t border-bakery pt-4">
          {actions.map((next) => (
            <button
              key={next}
              type="button"
              disabled={busy}
              onClick={() => onChange(order, next)}
              className={next === "CANCELLED" ? `${secondaryButton} !text-red-700` : primaryButton}
            >
              {actionLabel(next, pickup)}
            </button>
          ))}
        </div>
      )}
    </li>
  );
}
