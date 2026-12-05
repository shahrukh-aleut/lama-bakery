import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import PageShell from "../components/PageShell";
import Offers from "../components/Offers";
import { useShop } from "../context/ShopContext";
import { imageUrl } from "../lib/api";
import { rupees, weight } from "../lib/format";
import { card, primaryButton, secondaryButton } from "../lib/ui";

const round = "flex h-9 w-9 items-center justify-center rounded-full border border-bakery disabled:opacity-40";

export default function Cart() {
  const { cart, cartError, refreshCart, setQuantity, removeItem, clearCart } = useShop();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const run = async (task) => {
    setBusy(true);
    setError("");
    try {
      await task();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!cart) {
    return (
      <PageShell title="Your Cart" width="max-w-4xl">
        <p className="text-text-light">{cartError || "Loading your cart..."}</p>
        {cartError && (
          <button type="button" onClick={refreshCart} className={`${primaryButton} mt-4`}>Try again</button>
        )}
      </PageShell>
    );
  }

  return (
    <PageShell title="Your Cart" width="max-w-4xl">
      {error && <p role="alert" className="mb-4 text-sm font-medium text-red-700">{error}</p>}

      {cart.items.length === 0 ? (
        <div className={`${card} text-center`}>
          <p className="mb-5 text-text-light">Your cart is empty.</p>
          <Link to="/products" className={primaryButton}>Browse products</Link>
        </div>
      ) : (
        <>
          <ul className="space-y-4">
            {cart.items.map((item) => (
              <li key={item.id} className={`${card} flex flex-wrap items-center gap-4`}>
                <img
                  src={imageUrl(item.product?.imageUrl)}
                  alt=""
                  className="h-20 w-20 rounded-xl border border-bakery object-cover"
                />
                <div className="min-w-0 flex-1 basis-28">
                  <Link to={`/products/${item.product?.slug}`} className="block py-1 font-bold text-cocoa">
                    {item.product?.name}
                  </Link>
                  <p className="text-sm text-text-light">
                    {item.weightGrams ? `${weight(item.weightGrams)} · ` : ""}
                    {rupees(item.unitPrice)} each
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" aria-label="Decrease quantity" disabled={busy || item.quantity <= 1} onClick={() => run(() => setQuantity(item.id, item.quantity - 1))} className={round}>
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center font-bold">{item.quantity}</span>
                  <button type="button" aria-label="Increase quantity" disabled={busy || item.quantity >= 99} onClick={() => run(() => setQuantity(item.id, item.quantity + 1))} className={round}>
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <span className="ml-auto text-right font-bold text-cocoa sm:ml-0 sm:w-24">{rupees(item.lineTotal)}</span>
                <button type="button" aria-label={`Remove ${item.product?.name}`} disabled={busy} onClick={() => run(() => removeItem(item.id))} className={`${round} text-red-600`}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-6">
            <Offers subtotal={cart.subtotal} onApply={(code) => navigate("/checkout", { state: { coupon: code } })} />
          </div>

          <div className={`${card} mt-6`}>
            <div className="flex justify-between text-lg font-bold text-cocoa">
              <span>Subtotal ({cart.totalItems} items)</span>
              <span>{rupees(cart.subtotal)}</span>
            </div>
            <p className="mt-1 text-xs text-text-light">Delivery and discounts are calculated at checkout.</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-between">
              <button type="button" disabled={busy} onClick={() => run(clearCart)} className={secondaryButton}>Clear cart</button>
              <Link to="/checkout" className={primaryButton}>Proceed to checkout</Link>
            </div>
          </div>
        </>
      )}
    </PageShell>
  );
}
