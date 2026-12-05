import { FaWhatsapp } from "react-icons/fa";
import { useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { WHATSAPP_NUMBER } from "../data/content";
import { useToast } from "./ui/Toast";

/**
 * WhatsAppFab — floating green action button.
 * Pulse ring, periodic soft bounce, hover tooltip, toast on tap.
 */
export default function WhatsAppFab() {
  const [hovered, setHovered] = useState(false);
  const reduce = useReducedMotion();
  const showToast = useToast();
  const { pathname } = useLocation();

  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=Hi%20Lama%20Bakery%2C%20I%20would%20like%20to%20enquire%20about%20your%20products.`;

  if (pathname.startsWith("/admin")) return null;
  const covers = pathname === "/cart" || pathname === "/checkout";

  return (
    <div className={`fixed bottom-5 right-4 z-40 items-center sm:bottom-6 sm:right-6 ${covers ? "hidden sm:flex" : "flex"}`}>
      <AnimatePresence>
        {hovered ? (
          <motion.span
            initial={reduce ? false : { opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none mr-2 hidden whitespace-nowrap rounded-full bg-[#3E1A08] px-3.5 py-2 text-[11px] font-semibold text-[#FFF8F0] shadow-md sm:block sm:text-xs"
          >
            Chat with us
          </motion.span>
        ) : null}
      </AnimatePresence>

      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Lama Bakery on WhatsApp"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        onClick={() => showToast("Opening WhatsApp…")}
        className={`group relative flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_12px_28px_-6px_rgba(37,211,102,0.65)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105 sm:h-[58px] sm:w-[58px] ${
          reduce ? "" : "anim-bounce-soft anim-pulse-ring"
        }`}
      >
        <FaWhatsapp className="h-7 w-7 transition-transform duration-300 group-hover:scale-110 sm:h-8 sm:w-8" />
      </a>
    </div>
  );
}