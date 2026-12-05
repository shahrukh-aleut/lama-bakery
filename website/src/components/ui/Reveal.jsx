import { motion, useReducedMotion } from "framer-motion";

/**
 * Reveal — scroll-triggered entrance wrapper.
 * Fades + slides content in once when it enters the viewport.
 *
 * @param {number} delay   stagger delay in seconds
 * @param {number} y       vertical travel in px
 * @param {string} as      element/component to render (motion.div by default)
 */
export default function Reveal({
  children,
  delay = 0,
  y = 26,
  x = 0,
  blur = false,
  once = true,
  amount = 0.2,
  className = "",
  as = "div",
  ...rest
}) {
  const reduce = useReducedMotion();
  const MotionTag = motion[as] || motion.div;

  return (
    <MotionTag
      initial={reduce ? false : { opacity: 0, y, x, filter: blur ? "blur(8px)" : "blur(0px)" }}
      whileInView={{ opacity: 1, y: 0, x: 0, filter: "blur(0px)" }}
      viewport={{ once, amount }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay }}
      className={className}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}

/**
 * Stagger group — children animate in sequence.
 */
export function RevealGroup({ children, className = "", stagger = 0.1, delay = 0, amount = 0.15 }) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, amount }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: stagger, delayChildren: delay } },
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * RevealItem — child of RevealGroup.
 */
export function RevealItem({ children, className = "", y = 24, ...rest }) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={className}
      variants={{
        hidden: reduce ? { opacity: 1 } : { opacity: 0, y },
        show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
      }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}