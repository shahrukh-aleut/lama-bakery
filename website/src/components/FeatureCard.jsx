import { motion, useReducedMotion } from "framer-motion";
import Reveal from "./ui/Reveal";

/**
 * FeatureCard — USP tile with unique icon, gold gradient fill on hover,
 * ripple ring, bottom gold line and a large watermark number.
 */
export default function FeatureCard({ icon: Icon, title, description, index = 0, className = "" }) {
  const reduce = useReducedMotion();
  const number = String(index + 1).padStart(2, "0");

  return (
    <Reveal delay={Math.min(index * 0.08, 0.4)} y={28} className={className}>
      <div className="group relative h-full overflow-hidden rounded-2xl border border-[#EAD5BC] bg-[linear-gradient(180deg,#FFFFFF_0%,#FFF8F0_100%)] p-5 text-left shadow-[0_4px_12px_rgba(62,26,8,0.08)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2 hover:border-[#D4A055] hover:bg-[linear-gradient(180deg,#FFF8F0_0%,#FBEEDD_100%)] hover:shadow-[0_24px_60px_rgba(62,26,8,0.22)] sm:p-6">
        {/* Watermark number */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-1 -top-3 select-none font-serif text-[64px] font-extrabold leading-none text-[#6B3012]/[0.06] transition-colors duration-500 group-hover:text-[#D4A055]/[0.14] sm:text-[76px]"
        >
          {number}
        </span>

        {/* Icon circle */}
        <span className="relative mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#FBEEDD] text-[#B8863B] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:bg-gold-gradient group-hover:text-white group-hover:scale-110 group-hover:rotate-6">
          {!reduce ? (
            <motion.span
              aria-hidden="true"
              className="absolute inset-0 rounded-full border border-[#D4A055]"
              initial={{ scale: 1, opacity: 0 }}
              whileHover={{ scale: 1.5, opacity: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            />
          ) : null}
          <Icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.2} />
        </span>

        <h4 className="mb-2 text-base font-bold leading-snug text-[#3E1A08] font-heading sm:text-lg">
          {title}
        </h4>
        <p className="text-xs leading-relaxed text-[#8A5A3C] sm:text-sm">{description}</p>

        {/* Bottom gold line */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-[linear-gradient(90deg,#B8863B,#E8C48A)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
        />
      </div>
    </Reveal>
  );
}