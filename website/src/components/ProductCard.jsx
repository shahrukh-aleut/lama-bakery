import { FaWhatsapp } from "react-icons/fa";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { WHATSAPP_NUMBER } from "../data/content";
import { useToast } from "./ui/Toast";
import Reveal from "./ui/Reveal";

/**
 * ProductCard — tilt + glare, glass category pill, skeleton shimmer,
 * hover overlay with slide-up WhatsApp CTA.
 */
export default function ProductCard({ id, name, category, image, description, index = 0 }) {
  const reduce = useReducedMotion();
  const showToast = useToast();
  const [loaded, setLoaded] = useState(false);
  const frame = useRef(null);

  /* --- 3D tilt -------------------------------------------------------- */
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(my, [0, 1], [5, -5]), { stiffness: 220, damping: 22 });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-5, 5]), { stiffness: 220, damping: 22 });
  const glareX = useTransform(mx, [0, 1], ["0%", "100%"]);
  const glare = useTransform(
    glareX,
    (x) => `radial-gradient(220px circle at ${x} 30%, rgba(255,255,255,0.28), transparent 65%)`
  );

  const onMove = (event) => {
    if (reduce) return;
    const rect = frame.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set((event.clientX - rect.left) / rect.width);
    my.set((event.clientY - rect.top) / rect.height);
  };

  const reset = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  const orderUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hi Lama Bakery, I am interested in the "${name}". Please share the price and availability.`
  )}`;

  return (
    <Reveal delay={Math.min(index * 0.1, 0.4)} y={34} className="h-full">
      <motion.article
        ref={frame}
        onMouseMove={onMove}
        onMouseLeave={reset}
        style={reduce ? undefined : { rotateX, rotateY, transformPerspective: 1000 }}
        className="group relative h-full overflow-hidden rounded-2xl border border-[#EAD5BC] bg-white shadow-[0_4px_12px_rgba(62,26,8,0.08)] transition-shadow duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-[0_24px_60px_rgba(62,26,8,0.22)] sm:rounded-[16px]"
      >
        {/* Image */}
        <div className="relative h-[260px] overflow-hidden sm:h-[300px] lg:h-[330px]">
          {!loaded ? <div className="absolute inset-0 skeleton" aria-hidden="true" /> : null}

          <img
            src={image}
            alt={name}
            width="800"
            height="600"
            loading="lazy"
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={(e) => {
              e.currentTarget.src = "/assets/chocolate-dream-cake.webp";
              setLoaded(true);
            }}
            className={`h-full w-full object-cover transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.08] ${
              loaded ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* Gradient overlay that deepens on hover */}
          <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(62,26,8,0.88)_0%,rgba(62,26,8,0.35)_42%,rgba(62,26,8,0.05)_70%)] transition-opacity duration-500 group-hover:opacity-95" />

          {/* Cursor glare */}
          {!reduce ? (
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{ background: glare }}
            />
          ) : null}

          {/* Glass category pill */}
          <span className="absolute left-3 top-3 rounded-full border border-white/35 bg-white/18 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md sm:left-4 sm:top-4 sm:text-[10px]">
            {category}
          </span>

          {/* Slide-up WhatsApp CTA */}
          <a
            href={orderUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => showToast("Opening WhatsApp…")}
            className="absolute inset-x-3 bottom-3 flex min-h-[44px] translate-y-6 items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#E8C48A,#D4A055_55%,#B8863B)] text-xs font-bold text-white opacity-0 shadow-lg transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 sm:inset-x-4 sm:bottom-4 sm:text-sm"
          >
            <FaWhatsapp className="h-4 w-4" />
            Order on WhatsApp
          </a>

          {/* Title block */}
          <div className="absolute inset-x-4 bottom-4 transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-6 group-hover:opacity-0">
            <h3 className="text-lg font-bold tracking-tight text-white sm:text-xl lg:text-2xl font-heading">
              {name}
            </h3>
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-col p-4 sm:p-5">
          <p className="mb-4 line-clamp-2 text-xs leading-relaxed text-[#8A5A3C] sm:text-sm">{description}</p>

          <div className="mt-auto flex items-center gap-2">
            <Link
              to={`/products/${id}`}
              className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#6B3012] px-4 py-2.5 text-xs font-bold text-white transition-colors duration-300 hover:bg-[#3E1A08] sm:flex-none sm:text-sm"
            >
              <ShoppingCart className="h-4 w-4 shrink-0" />
              View
            </Link>

            <a
              href={orderUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => showToast("Opening WhatsApp…")}
              className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[#EAD5BC] bg-[#FBEEDD] px-4 py-2.5 text-xs font-bold text-[#6B3012] transition-colors duration-300 hover:bg-[#F5E2CC] sm:flex-none sm:text-sm"
            >
              <FaWhatsapp className="h-4 w-4 shrink-0" />
              Enquire
            </a>
          </div>
        </div>
      </motion.article>
    </Reveal>
  );
}