import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import PageShell from "../components/PageShell";
import { useShop } from "../context/ShopContext";
import { codLabel, rupees, weight } from "../lib/format";
import { card, primaryButton, secondaryButton } from "../lib/ui";
import { useShopConfig } from "../lib/config";
import { payForOrder } from "../lib/razorpay";
import { orderMessage, whatsappLink } from "../lib/whatsapp";
import { FaWhatsapp } from "react-icons/fa";
import PayDetails from "../components/PayDetails";

const STATUS = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PROCESSING: "Being prepared",
  READY_FOR_DELIVERY: "Ready",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

const whatsappButton =
  "inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#128C4B] px-5 text-sm font-bold text-white hover:bg-[#0F7A41]";

export default function Orders() {
  const { request, session } = useShop();
  const { placed, payment, paymentError, whatsapp } = useLocation().state || {};
  const { onlinePayment } = useShopConfig();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(async () => {
    const { data } = await request("/customer/orders?limit=50");
    const received = Date.now();
    setNow(received);
    setOrders(data.map((o) => ({ ...o, cancelUntil: received + (o.cancelSecondsLeft || 0) * 1000 })));
  }, [request]);

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, [load]);

  /* Counts down while any order can still be cancelled */
  const counting = Boolean(orders?.some((o) => o.cancelUntil > now));
  useEffect(() => {
    if (!counting) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [counting]);

  const pay = async (order) => {
    setBusyId(order.id);
    setError("");
    try {
      await payForOrder(order.id, request, session.user);
    } catch (err) {
      setError(err.message);
    } finally {
      await load().catch(() => undefined);
      setBusyId("");
    }
  };

  const cancel = async (order) => {
    if (!window.confirm(`Cancel order ${order.orderNumber}?`)) return;
    setBusyId(order.id);
    setError("");
    try {
      await request(`/customer/orders/${order.id}/cancel`, { method: "POST", body: {} });
      await load();
    } catch (err) {
      // the order may have moved on: show its latest state with the reason
      await load().catch(() => undefined);
      setError(err.message);
    } finally {
      setBusyId("");
    }
  };

  return (
    <PageShell title="My Orders" width="max-w-4xl">
      {placed && (
        <p role="status" className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-800">
          {payment === "pending"
            ? `Order ${placed} is saved, but payment is not complete. Use "Pay now" below.`
            : `Order ${placed} placed successfully${payment === "paid" ? " and paid" : ""}. Thank you!`}
          {paymentError && <span className="block font-normal text-red-700">{paymentError}</span>}
          {whatsapp && (
            <span className="mt-2 flex flex-wrap items-center gap-3 font-normal">
              Press send in WhatsApp to book it. WhatsApp did not open?
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={whatsappButton}>
                <FaWhatsapp className="h-5 w-5" aria-hidden="true" /> Send on WhatsApp
              </a>
            </span>
          )}
        </p>
      )}
      {placed && payment !== "paid" && <PayDetails orderNumber={placed} />}
      {error && <p role="alert" className="mb-4 text-sm font-medium text-red-700">{error}</p>}

      {!orders ? (
        !error && <p className="text-text-light">Loading your orders...</p>
      ) : orders.length === 0 ? (
        <div className={`${card} text-center`}>
          <p className="mb-5 text-text-light">You have no orders yet.</p>
          <Link to="/products" className={primaryButton}>Browse products</Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => {
            const online = order.paymentMethod === "RAZORPAY";
            const unpaid = online && ["PENDING", "FAILED"].includes(order.paymentStatus) && order.orderStatus !== "CANCELLED";
            const secondsLeft = Math.ceil((order.cancelUntil - now) / 1000);
            return (
            <li key={order.id} className={card}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-cocoa">{order.orderNumber}</p>
                  <p className="text-xs text-text-light">
                    {new Date(order.createdAt).toLocaleString("en-IN")} ·{" "}
                    {order.orderType === "PICKUP" ? "Pickup" : "Home delivery"}
                  </p>
                </div>
                <span className="rounded-full bg-[#FBEEDD] px-3 py-1 text-xs font-bold text-[#6B3012]">
                  {STATUS[order.orderStatus] || order.orderStatus}
                </span>
              </div>
              <ul className="mt-3 space-y-1 text-sm">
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
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-bakery pt-3">
                <div>
                  <span className="font-bold text-cocoa">Total {rupees(order.totalAmount)}</span>
                  <p className="text-xs text-text-light">
                    {online ? "Online payment" : codLabel(order.orderType)}
                    {online || order.paymentStatus === "PAID" ? `: ${order.paymentStatus.toLowerCase()}` : ""}
                  </p>
                  {online && order.paymentStatus === "PAID" && order.orderStatus !== "DELIVERED" && order.orderStatus !== "CANCELLED" && (
                    <p className="text-xs text-text-light">To cancel a paid order, please call the shop.</p>
                  )}
                </div>
                <div className="flex flex-wrap items-start gap-2">
                  {order.orderStatus === "PENDING" && (
                    <a href={whatsappLink(orderMessage(order, session.user))} target="_blank" rel="noopener noreferrer" className={whatsappButton}>
                      <FaWhatsapp className="h-5 w-5" aria-hidden="true" /> Send on WhatsApp
                    </a>
                  )}
                  {unpaid && onlinePayment && (
                    <button type="button" disabled={busyId === order.id} onClick={() => pay(order)} className={primaryButton}>
                      Pay now
                    </button>
                  )}
                  {secondsLeft > 0 && (
                    <div className="flex flex-col items-center gap-1">
                      <button type="button" disabled={busyId === order.id} onClick={() => cancel(order)} className={secondaryButton}>
                        Cancel order
                      </button>
                      <span className="text-xs text-text-light">
                        Available for {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, "0")}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </li>
            );
          })}
        </ul>
      )}
    </PageShell>
  );
}
