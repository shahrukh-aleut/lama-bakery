import { useCallback, useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Banknote, CreditCard } from "lucide-react";
import PageShell from "../components/PageShell";
import { useShop } from "../context/ShopContext";
import { codLabel, rupees, weight } from "../lib/format";
import { card, input, primaryButton, secondaryButton } from "../lib/ui";
import { useShopConfig } from "../lib/config";
import { payForOrder } from "../lib/razorpay";
import AddressFields from "../components/AddressFields";
import Offers from "../components/Offers";
import { EMPTY_ADDRESS, addressText, onlyDigits } from "../lib/address";
import { BUSINESS } from "../data/content";
import { orderMessage, whatsappLink } from "../lib/whatsapp";
import { FaWhatsapp } from "react-icons/fa";

export default function Checkout() {
  const { cart, session, request, refreshCart, updateUser } = useShop();
  const navigate = useNavigate();
  const newAddress = () => ({
    ...EMPTY_ADDRESS,
    fullName: session.user.name || "",
    phone: session.user.phone || "",
  });

  const [orderType, setOrderType] = useState("DELIVERY");
  const [addresses, setAddresses] = useState(null);
  const [addressId, setAddressId] = useState("");
  const [form, setForm] = useState(newAddress);
  const [showForm, setShowForm] = useState(false);
  const [contact, setContact] = useState({ name: session.user.name || "", phone: session.user.phone || "" });
  const [deliveryDate, setDeliveryDate] = useState("");
  const [note, setNote] = useState("");
  const chosen = useLocation().state?.coupon || ""; // picked on the cart page
  const [couponInput, setCouponInput] = useState(chosen);
  const [couponCode, setCouponCode] = useState(chosen);
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState("");
  const [couponError, setCouponError] = useState("");
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState(false);
  const { onlinePayment, whatsappUpdates } = useShopConfig();
  const [payment, setPayment] = useState("COD");
  const [whatsapp, setWhatsapp] = useState(false);
  const errorRef = useRef(null);
  // cash is always possible; online payment appears once it is set up
  const method = onlinePayment ? payment : "COD";
  const paymentOptions = [
    ["COD", codLabel(orderType), orderType === "PICKUP" ? "Pay in cash at the shop when you collect it" : "Pay in cash when your order arrives", Banknote],
    ...(onlinePayment ? [["RAZORPAY", "Pay online", "UPI, card or net banking", CreditCard]] : []),
  ];

  const loadAddresses = useCallback(async () => {
    const { data } = await request("/customer/addresses");
    setAddresses(data);
    setAddressId(data.find((a) => a.isDefault)?.id || data[0]?.id || "");
    setShowForm(data.length === 0);
  }, [request]);

  useEffect(() => {
    loadAddresses().catch((err) => setError(err.message));
  }, [loadAddresses]);

  /* Never let a problem go unseen */
  useEffect(() => {
    if (error) errorRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [error]);

  /* The server prices the order; recalculate when anything that affects it changes */
  const subtotal = cart?.subtotal;
  useEffect(() => {
    if (!subtotal) return undefined;
    let stale = false;
    request("/customer/orders/quote", {
      method: "POST",
      body: { orderType, ...(couponCode ? { couponCode } : {}) },
    })
      .then(({ data }) => !stale && setQuote(data))
      .catch((err) => {
        if (stale) return;
        if (couponCode) {
          setCouponError(err.message);
          setCouponCode("");
        } else {
          setQuote(null);
          setError(err.message);
        }
      });
    return () => {
      stale = true;
    };
  }, [request, orderType, couponCode, subtotal]);

  if (cart && cart.items.length === 0 && !placed) return <Navigate to="/cart" replace />;

  const applyCoupon = (code = couponInput.trim()) => {
    if (!code) return;
    setCouponError("");
    setCouponInput(code);
    setCouponCode(code);
  };

  const removeCoupon = () => {
    setCouponError("");
    setCouponInput("");
    setCouponCode("");
  };

  /* One button: saves a newly typed address, then places the order */
  const placeOrder = async (e) => {
    e.preventDefault();
    setError("");
    const delivery = orderType === "DELIVERY";
    if (delivery && !showForm && !addressId) {
      setError("Please add a delivery address.");
      return;
    }
    setBusy(true);
    const viaWhatsapp = e.nativeEvent.submitter?.value === "whatsapp";
    // opened during the tap, otherwise the browser blocks it
    const chat = viaWhatsapp ? window.open("", "_blank") : null;
    if (chat?.document?.body) chat.document.body.textContent = "Saving your order and opening WhatsApp...";
    try {
      let deliveryAddressId = addressId;
      if (delivery && showForm) {
        const { data } = await request("/customer/addresses", { method: "POST", body: form });
        deliveryAddressId = data.id;
        // keep it selected, so a retry does not save it twice
        setAddresses((list) => [...(list || []), data]);
        setAddressId(data.id);
        setShowForm(false);
        setForm(newAddress());
      }
      if (!delivery) {
        const { data } = await request("/customer/profile", { method: "PUT", body: contact });
        updateUser({ name: data.name, phone: data.phone });
      }
      const { data: order } = await request("/customer/orders", {
        method: "POST",
        body: {
          orderType,
          paymentMethod: method,
          ...(whatsappUpdates && whatsapp ? { whatsappOptIn: true } : {}),
          ...(delivery ? { addressId: deliveryAddressId } : { pickupLocation: BUSINESS.address.slice(0, 255) }),
          ...(couponCode ? { couponCode } : {}),
          ...(deliveryDate ? { deliveryDate } : {}),
          ...(note.trim() ? { customerNote: note.trim() } : {}),
        },
      });
      setPlaced(true);
      const state = { placed: order.orderNumber };
      if (order.paymentMethod === "RAZORPAY") {
        // The order exists now; if payment fails it can be paid from My Orders.
        try {
          const paid = await payForOrder(order.id, request, session.user);
          state.payment = paid ? "paid" : "pending";
        } catch (err) {
          state.payment = "pending";
          state.paymentError = err.message;
        }
      }
      if (viaWhatsapp) {
        state.whatsapp = whatsappLink(orderMessage(order, contact));
        if (chat) {
          chat.opener = null;
          chat.location.replace(state.whatsapp);
        }
      }
      await refreshCart();
      navigate("/orders", { replace: true, state });
    } catch (err) {
      chat?.close();
      setError(err.message);
      setBusy(false);
    }
  };

  const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD, local time
  const waiting = !quote || (orderType === "DELIVERY" && !addresses);

  return (
    <PageShell title="Checkout" width="max-w-5xl">
      <form onSubmit={placeOrder} className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className={card}>
            <h2 className="mb-4 font-bold text-cocoa">How would you like to receive it?</h2>
            <div className="flex flex-wrap gap-3">
              {[["DELIVERY", "Home delivery"], ["PICKUP", "Pick up from shop"]].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={orderType === value}
                  onClick={() => {
                    setError("");
                    setOrderType(value);
                  }}
                  className={orderType === value ? primaryButton : secondaryButton}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>

          {orderType === "DELIVERY" && (
            <section className={card}>
              <h2 className="mb-4 font-bold text-cocoa">Delivery address</h2>
              {!addresses ? (
                <div className="text-sm text-text-light">
                  <p>Loading addresses...</p>
                  {error && (
                    <button type="button" onClick={() => loadAddresses().then(() => setError(""), (err) => setError(err.message))} className={`${secondaryButton} mt-3`}>
                      Try again
                    </button>
                  )}
                </div>
              ) : showForm ? (
                <>
                  <AddressFields value={form} onChange={setForm} />
                  {addresses.length > 0 && (
                    <button type="button" onClick={() => setShowForm(false)} className={`${secondaryButton} mt-4`}>
                      Use a saved address
                    </button>
                  )}
                </>
              ) : (
                <div className="space-y-3">
                  {addresses.map((a) => (
                    <label key={a.id} className="flex cursor-pointer gap-3 rounded-xl border border-bakery p-3 text-sm">
                      <input type="radio" name="address" checked={addressId === a.id} onChange={() => setAddressId(a.id)} />
                      <span>
                        <strong>{a.fullName}</strong> · {a.phone}
                        <br />
                        {addressText(a)}
                      </span>
                    </label>
                  ))}
                  <button type="button" onClick={() => setShowForm(true)} className={secondaryButton}>
                    Add new address
                  </button>
                </div>
              )}
            </section>
          )}

          <section className={`${card} space-y-3`}>
            {orderType === "PICKUP" && (
              <>
                <h2 className="font-bold text-cocoa">Your contact details</h2>
                <p className="text-sm text-text-light">Pick up at: {BUSINESS.address}</p>
                <input required minLength={2} value={contact.name} onChange={(e) => setContact((c) => ({ ...c, name: e.target.value }))} placeholder="Your name" aria-label="Your name" autoComplete="name" className={input} />
                <input required pattern="[0-9]{10,15}" inputMode="numeric" value={contact.phone} onChange={(e) => setContact((c) => ({ ...c, phone: onlyDigits(e.target.value, 15) }))} placeholder="Phone number (10 digits)" aria-label="Phone number" autoComplete="tel" className={input} />
              </>
            )}
            <label className="block text-sm font-semibold text-cocoa">
              {orderType === "DELIVERY" ? "Delivery date" : "Pickup date"} (optional)
              <input type="date" min={today} value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} className={`${input} mt-1`} />
            </label>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} rows={3} placeholder="Message on cake or any note (optional)" aria-label="Order note" className={input} />
          </section>
        </div>

        <aside className={`${card} h-fit space-y-4`}>
          <h2 className="font-bold text-cocoa">Order summary</h2>
          <ul className="space-y-2 text-sm">
            {cart?.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-3">
                <span>
                  {item.product?.name}
                  {item.weightGrams ? ` (${weight(item.weightGrams)})` : ""} × {item.quantity}
                </span>
                <span>{rupees(item.lineTotal)}</span>
              </li>
            ))}
          </ul>

          <div className="flex gap-2">
            <input
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault(); // apply the coupon, do not place the order
                  applyCoupon();
                }
              }}
              placeholder="Coupon code"
              aria-label="Coupon code"
              className={input}
            />
            <button type="button" disabled={!couponInput.trim()} onClick={() => applyCoupon()} className={secondaryButton}>
              Apply
            </button>
          </div>
          {couponError && <p role="alert" className="text-xs text-red-700">{couponError}</p>}
          {couponCode && quote?.discountAmount > 0 && (
            <p className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-green-50 px-3 py-2 text-sm font-semibold text-green-800">
              {couponCode} applied, you save {rupees(quote.discountAmount)}
              <button type="button" onClick={removeCoupon} className="min-h-[32px] text-xs font-bold text-red-600">Remove</button>
            </p>
          )}
          <Offers subtotal={cart?.subtotal} applied={couponCode} onApply={applyCoupon} />

          {quote && (
            <dl className="space-y-1 border-t border-bakery pt-3 text-sm">
              <Row label="Subtotal" value={rupees(quote.subtotal)} />
              {quote.discountAmount > 0 && <Row label={`Discount (${couponCode})`} value={`- ${rupees(quote.discountAmount)}`} />}
              <Row label="Delivery" value={quote.deliveryCharge > 0 ? rupees(quote.deliveryCharge) : "Free"} />
              {quote.taxAmount > 0 && <Row label="Tax" value={rupees(quote.taxAmount)} />}
              <Row label="Total" value={rupees(quote.totalAmount)} bold />
            </dl>
          )}

          <fieldset className="space-y-2 text-sm">
            <legend className="mb-2 font-bold text-cocoa">Payment method</legend>
            {paymentOptions.map(([value, label, help, Icon]) => (
              <label
                key={value}
                className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-xl border-2 px-3 py-2 ${
                  method === value ? "border-[#D8901C] bg-[#FBF0DD]" : "border-bakery"
                }`}
              >
                <input type="radio" name="payment" value={value} checked={method === value} onChange={() => setPayment(value)} className="h-5 w-5 shrink-0 accent-[#6B3012]" />
                <Icon className="h-6 w-6 shrink-0 text-[#6B3012]" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block font-bold text-cocoa">{label}</span>
                  <span className="block text-xs text-text-light">{help}</span>
                </span>
              </label>
            ))}
          </fieldset>
          {whatsappUpdates && (
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={whatsapp} onChange={(e) => setWhatsapp(e.target.checked)} />
              <span>Send my order updates on WhatsApp to this phone number.</span>
            </label>
          )}
          {error && (
            <p ref={errorRef} role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
              {error}
            </p>
          )}
          <button type="submit" disabled={busy || waiting} className={`${primaryButton} w-full`}>
            {busy ? "Placing order..." : waiting ? "Please wait..." : method === "RAZORPAY" ? "Place order and pay" : "Place order"}
          </button>
          {method === "COD" && (
            <>
              <button type="submit" value="whatsapp" disabled={busy || waiting} className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#128C4B] px-5 text-sm font-bold text-white hover:bg-[#0F7A41] disabled:opacity-50">
                <FaWhatsapp className="h-5 w-5" aria-hidden="true" /> Order on WhatsApp
              </button>
              <p className="text-center text-xs text-text-light">Your order is saved, then WhatsApp opens. Press send there.</p>
            </>
          )}
        </aside>
      </form>
    </PageShell>
  );
}

function Row({ label, value, bold }) {
  return (
    <div className={`flex justify-between ${bold ? "text-base font-bold text-cocoa" : ""}`}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
