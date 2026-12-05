import { useEffect, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

/**
 * ScrollProgress — thin gold bar pinned to the very top of the viewport.
 */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });
  const reduce = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      style={reduce ? { scaleX: 1, opacity: 0 } : { scaleX }}
      className="fixed inset-x-0 top-0 z-[70] h-[3px] origin-left bg-[linear-gradient(90deg,#B8863B,#E8C48A,#D4A055)]"
    />
  );
}

/**
 * ScrollTop — appears after 400px, circular ring shows scroll percentage.
 */
export function ScrollTop({ threshold = 400 }) {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      const top = window.scrollY;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setVisible(top > threshold);
      setProgress(height > 0 ? Math.min(1, top / height) : 0);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [threshold]);

  const radius = 20;
  const circumference = 2 * Math.PI * radius;

  return (
    <motion.button
      type="button"
      aria-label="Scroll back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })}
      initial={false}
      animate={visible ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.8, y: 10 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      style={{ pointerEvents: visible ? "auto" : "none" }}
      className="fixed bottom-[86px] right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-[#EAD5BC] bg-white/92 shadow-[0_12px_32px_rgba(62,26,8,0.16)] backdrop-blur transition-colors hover:bg-[#FFF8F0] sm:bottom-[96px] sm:right-6 sm:h-14 sm:w-14"
    >
      <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r={radius} fill="none" stroke="#F0E2CE" strokeWidth="2.5" />
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke="#D4A055"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          style={{ transition: "stroke-dashoffset 0.15s linear" }}
        />
      </svg>
      <svg className="relative h-4 w-4 text-[#6B3012]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5" />
        <path d="m5 12 7-7 7 7" />
      </svg>
    </motion.button>
  );
}