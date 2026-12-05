import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import { useShop } from "../context/ShopContext";
import { activeVariants, rupees, weight } from "../lib/format";
import { primaryButton } from "../lib/ui";

/* Weight picker (cakes), price and the Add to Cart button */
export default function AddToCart({ product, quantity = 1 }) {
  const { session, addToCart, openCart } = useShop();
  const navigate = useNavigate();
  const location = useLocation();
  const [variantId, setVariantId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const isCake = product.category === "CAKES";
  const variants = activeVariants(product);
  const variant = variants.find((v) => v.id === variantId) || variants[0];
  const available = !isCake || Boolean(variant);
  const price = isCake ? variant?.price : product.price;

  const handleAdd = async () => {
    if (!session) {
      navigate("/login", { state: { from: location.pathname + location.search } });
      return;
    }
    setBusy(true);
    setError("");
    try {
      await addToCart({
        productId: product.id,
        ...(isCake ? { productVariantId: variant.id } : {}),
        quantity,
      });
      openCart(`${product.name} added to cart`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      {isCake && variants.length > 0 && (
        <div className="grid grid-cols-3 gap-1 sm:gap-1.5" role="group" aria-label="Choose weight">
          {variants.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={v.id === variant.id}
              aria-label={weight(v.weightGrams)}
              onClick={() => setVariantId(v.id)}
              className={`min-h-[38px] rounded-xl border px-1 py-1 text-xs font-semibold leading-tight sm:rounded-full ${
                v.id === variant.id
                  ? "border-[#6B3012] bg-[#6B3012] text-white"
                  : "border-[#EAD5BC] bg-white text-[#6B3012]"
              }`}
            >
              {/* narrow cards stack the number above the unit */}
              {weight(v.weightGrams).split(" ").map((part, i) => (
                <span key={part} className={`block sm:inline ${i ? "text-[10px] sm:ml-1 sm:text-xs" : "text-sm sm:text-xs"}`}>
                  {part}
                </span>
              ))}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <span className="text-lg font-bold text-cocoa">
          {available ? rupees(price) : "Currently unavailable"}
        </span>
        <button type="button" onClick={handleAdd} disabled={busy || !available} className={`${primaryButton} w-full whitespace-nowrap !px-2 !text-[13px] sm:w-auto sm:!px-5 sm:!text-sm`}>
          <ShoppingCart className="hidden h-4 w-4 shrink-0 min-[360px]:block" aria-hidden="true" />
          {busy ? "Adding..." : "Add to Cart"}
        </button>
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
