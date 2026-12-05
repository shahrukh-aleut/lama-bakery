import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CircleCheck, Minus, Plus, Trash2, X } from "lucide-react";
import { useShop } from "../context/ShopContext";
import { imageUrl, FALLBACK_IMAGE } from "../lib/api";
import { rupees, weight } from "../lib/format";
import { primaryButton, secondaryButton } from "../lib/ui";

const round = "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-bakery disabled:opacity-40";

/* Slides in from the right after "Add to Cart", so ordering is one tap away */
export default function CartDrawer() {
  const { cartNotice, closeCart } = useShop();
  const { pathname } = useLocation();

  // any move to another page (checkout, cart) puts the drawer away
  useEffect(() => {
    closeCart();
  }, [pathname, closeCart]);

  return cartNotice ? <Panel notice={cartNotice} onClose={closeCart} /> : null;
}

function Panel({ notice, onClose }) {
  const { cart, setQuantity, removeItem } = useShop();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ref = useRef(null);
  const items = cart?.items || [];

  useEffect(() => {
    const dialog = ref.current;
    const root = document.documentElement;
    const before = root.style.overflow;
    dialog.showModal();
    dialog.focus();
    root.style.overflow = "hidden"; // the page behind stays still
    return () => {
      root.style.overflow = before;
      dialog.close();
    };
  }, []);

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

  const dismiss = (event) => {
    event.preventDefault();
    onClose();
  };

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      aria-label="Your cart"
      onCancel={dismiss}
      onKeyDown={(e) => {
        if (e.key === "Escape") dismiss(e);
      }}
      // a tap on the dimmed page beside the drawer closes it
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="drawer-in fixed inset-y-0 left-auto right-0 m-0 ml-auto h-[100dvh] max-h-[100dvh] w-[min(26rem,calc(100vw-2.5rem))] max-w-none overflow-hidden bg-white p-0 text-cocoa shadow-2xl outline-none backdrop:bg-black/50"
    >
      <div className="flex h-full flex-col">
        <header className="border-b border-bakery px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-xl font-bold">
              Your Cart <span className="text-sm font-semibold text-text-light">({cart?.totalItems || 0})</span>
            </h2>
            <button type="button" onClick={onClose} aria-label="Close cart" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-[#FBEEDD]">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <p role="status" className="mt-1 flex items-start gap-2 text-sm font-semibold text-green-700">
            <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {notice}
          </p>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4">
          {error && <p role="alert" className="pt-3 text-sm font-medium text-red-700">{error}</p>}
          {items.length === 0 ? (
            <p className="py-12 text-center text-text-light">Your cart is empty.</p>
          ) : (
            <ul className="divide-y divide-[#F0E2CF]">
              {items.map((item) => (
                <li key={item.id} className="flex gap-3 py-3">
                  <img
                    src={imageUrl(item.product?.imageUrl)}
                    alt=""
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }}
                    className="h-16 w-16 shrink-0 rounded-xl border border-bakery object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold leading-snug [overflow-wrap:anywhere]">{item.product?.name}</p>
                    <p className="text-xs text-text-light">
                      {item.weightGrams ? `${weight(item.weightGrams)} · ` : ""}
                      {rupees(item.unitPrice)} each
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <button type="button" aria-label={`Decrease quantity of ${item.product?.name}`} disabled={busy || item.quantity <= 1} onClick={() => run(() => setQuantity(item.id, item.quantity - 1))} className={round}>
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-7 text-center font-bold">{item.quantity}</span>
                      <button type="button" aria-label={`Increase quantity of ${item.product?.name}`} disabled={busy || item.quantity >= 99} onClick={() => run(() => setQuantity(item.id, item.quantity + 1))} className={round}>
                        <Plus className="h-4 w-4" />
                      </button>
                      <button type="button" aria-label={`Remove ${item.product?.name}`} disabled={busy} onClick={() => run(() => removeItem(item.id))} className={`${round} text-red-600`}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                      <span className="ml-auto font-bold">{rupees(item.lineTotal)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <footer className="space-y-3 border-t border-bakery px-4 py-4">
          {items.length > 0 && (
            <>
              <div className="flex justify-between text-lg font-bold">
                <span>Subtotal</span>
                <span>{rupees(cart.subtotal)}</span>
              </div>
              <p className="text-xs text-text-light">Delivery and discounts are calculated at checkout.</p>
              <Link to="/checkout" onClick={onClose} className={`${primaryButton} w-full`}>
                Order now
              </Link>
            </>
          )}
          <div className="flex gap-3">
            <Link to="/cart" onClick={onClose} className={`${secondaryButton} flex-1`}>View cart</Link>
            <button type="button" onClick={onClose} className={`${secondaryButton} flex-1`}>Shop more</button>
          </div>
        </footer>
      </div>
    </dialog>
  );
}
