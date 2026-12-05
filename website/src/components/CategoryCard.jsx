import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import Reveal from "./ui/Reveal";

/**
 * CategoryCard — premium bakery product card.
 * Image + serif name + small heart decoration. No purchase buttons.
 * Optional `featured` golden border and `badge` (e.g. "Best Seller").
 */
export default function CategoryCard({
  slug,
  to,
  title,
  image,
  index = 0,
  featured = false,
  badge = null,
}) {
  const href = to || (slug ? `/products?category=${slug}` : "/products");

  return (
    <Reveal delay={Math.min(index * 0.1, 0.35)} y={30} className="h-full">
      <Link
        to={href}
        aria-label={`View ${title}`}
        className={[
          "group relative flex h-full flex-col overflow-hidden rounded-[22px] border bg-[#FFFDF8]",
          "shadow-[0_10px_28px_-16px_rgba(62,26,8,0.38)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          "hover:-translate-y-2 hover:shadow-[0_22px_44px_-18px_rgba(62,26,8,0.48)] sm:rounded-[26px]",
          featured
            ? "border-2 border-[#C99545] p-[3px]"
            : "border border-[#E8D3B4]",
        ].join(" ")}
      >
        {/* Image */}
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[18px] sm:rounded-[21px]">
          <img
            src={image}
            alt={title}
            loading="lazy"
            decoding="async"
            onError={(e) => {
              e.currentTarget.src = "/assets/chocolate-dream-cake.webp";
            }}
            className="h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
          />

          <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(62,26,8,0.18)_0%,transparent_38%)]" />

          {/* Best Seller badge */}
          {badge ? (
            <span className="absolute right-2 top-2 rounded-full border border-white/50 bg-[linear-gradient(135deg,#E7C181,#B8863B)] px-2.5 py-1.5 text-[8px] font-bold uppercase tracking-[0.12em] text-white shadow-[0_6px_16px_rgba(62,26,8,0.28)] sm:right-3 sm:top-3 sm:px-3 sm:text-[9px]">
              {badge}
            </span>
          ) : null}
        </div>

        {/* Name + heart */}
        <div className="flex min-h-[86px] flex-1 flex-col items-center justify-center gap-2 px-2 py-3 sm:min-h-[100px] sm:px-3 sm:py-4">
          <h3 className="font-heading text-center text-[15px] font-bold leading-tight tracking-tight text-[#3E1A08] sm:text-[17px] lg:text-[18px]">
            {title}
          </h3>
          <Heart
            aria-hidden="true"
            className="h-4 w-4 text-[#C99545] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-125 group-hover:fill-[#C99545]/20 group-hover:text-[#A96F32]"
            strokeWidth={2.2}
          />
        </div>
      </Link>
    </Reveal>
  );
}