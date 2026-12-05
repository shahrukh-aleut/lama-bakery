import { useEffect, useState } from "react";
import { Tag } from "lucide-react";
import { useShop } from "../context/ShopContext";
import { couponText, shortDate } from "../lib/coupon";
import { rupees } from "../lib/format";
import { card } from "../lib/ui";

/* Coupons the admin has switched on that this customer can use */
export default function Offers({ subtotal = 0, applied = "", onApply }) {
  const { request } = useShop();
  const [offers, setOffers] = useState([]);

  useEffect(() => {
    let stale = false;
    request("/coupons/available")
      .then(({ data }) => !stale && setOffers(data))
      .catch(() => undefined); // a code can still be typed in
    return () => {
      stale = true;
    };
  }, [request]);

  if (offers.length === 0) return null;

  return (
    <section className={`${card} !p-4`} aria-label="Available offers">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-cocoa">
        <Tag className="h-4 w-4" aria-hidden="true" /> Available offers
      </h2>
      <ul className="space-y-3">
        {offers.map((offer) => {
          const short = Number(offer.minimumOrderAmount) - Number(subtotal);
          const isApplied = applied === offer.code;
          return (
            <li key={offer.code} className="rounded-xl border border-dashed border-[#B8863B] p-3">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-sm font-bold text-[#6B3012] [overflow-wrap:anywhere]">{offer.code}</span>
                <button
                  type="button"
                  disabled={short > 0 || isApplied}
                  onClick={() => onApply(offer.code)}
                  className="min-h-[36px] shrink-0 rounded-full bg-[#FBEEDD] px-4 text-xs font-bold text-[#6B3012] disabled:opacity-50"
                >
                  {isApplied ? "Applied" : "Apply"}
                </button>
              </div>
              <p className="mt-1 text-sm text-cocoa">{couponText(offer)}</p>
              <p className="text-xs text-text-light">
                {short > 0 ? `Add items worth ${rupees(short)} more to use this. ` : ""}
                {offer.expiryDate ? `Valid till ${shortDate(offer.expiryDate)}` : ""}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
