import { Link } from "react-router-dom";
import AddToCart from "./AddToCart";
import { imageUrl, FALLBACK_IMAGE } from "../lib/api";
import { sortedImages } from "../lib/format";

/* Catalog card for a product loaded from the backend */
export default function ShopProductCard({ product, badge }) {
  const image = sortedImages(product)[0];
  const isCake = product.category === "CAKES";

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-bakery bg-white shadow-sm transition-shadow hover:shadow-[0_18px_40px_rgba(62,26,8,0.16)]">
      <Link to={`/products/${product.slug}`} className="relative block bg-white">
        {badge && (
          <span className="absolute left-3 top-3 rounded-full bg-[#D4A055] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow">
            {badge}
          </span>
        )}
        <img
          src={imageUrl(image?.imageUrl)}
          alt={product.name}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
          /* accessory photos are cut-outs, so show them whole */
          className={`aspect-square w-full sm:aspect-auto sm:h-64 ${isCake ? "object-cover" : "object-contain p-2"}`}
        />
      </Link>

      <div className="flex flex-1 flex-col gap-2 border-t border-bakery p-2.5 sm:gap-3 sm:p-4">
        <h3 className="break-words font-heading text-sm font-bold leading-snug text-cocoa sm:text-base">
          <Link to={`/products/${product.slug}`} className="block py-1">{product.name}</Link>
        </h3>
        <div className="mt-auto">
          <AddToCart product={product} />
        </div>
      </div>
    </article>
  );
}
