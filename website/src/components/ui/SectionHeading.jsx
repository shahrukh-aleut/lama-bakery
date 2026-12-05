import { motion, useReducedMotion } from "framer-motion";

/**
 * Gold ornament divider: line — bakery icon — line, drawing outward from the centre.
 */
export function Ornament({ icon = null }) {
  const reduce = useReducedMotion();

  return (
    <div className="mt-4 flex items-center justify-center gap-3 sm:mt-5">
      <motion.span
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="block h-px w-16 origin-right bg-gradient-to-l from-[#D4A055] via-[#D4A055]/70 to-transparent sm:w-28"
      />

      <motion.span
        initial={reduce ? false : { scale: 0.6, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D4A055]/60 bg-[#FFF9ED] text-[#B8863B] shadow-[0_5px_18px_-10px_rgba(62,26,8,0.45)] sm:h-11 sm:w-11"
      >
        {icon ?? <span className="h-1.5 w-1.5 rounded-full bg-[#D4A055]" />}
      </motion.span>

      <motion.span
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="block h-px w-16 origin-left bg-gradient-to-r from-[#D4A055] via-[#D4A055]/70 to-transparent sm:w-28"
      />
    </div>
  );
}

/**
 * SectionHeading — eyebrow, fluid title (string or ReactNode), subtitle and
 * gold ornament. The title may include highlighted spans for warm gold accents.
 */
export default function SectionHeading({
  title,
  subtitle,
  eyebrow = null,
  ornament = null,
  align = "center",
  className = "",
}) {
  const reduce = useReducedMotion();
  const alignment = align === "left" ? "text-left items-start" : "text-center items-center";

  return (
    <div className={`mb-9 flex flex-col sm:mb-12 ${alignment} ${className}`}>
      {eyebrow ? (
        <motion.span
          initial={reduce ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#D4A055]/12 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#B8863B] sm:text-xs"
        >
          {eyebrow}
        </motion.span>
      ) : null}

      <motion.h2
        initial={reduce ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="h-fluid-sm font-heading max-w-3xl font-bold leading-[1.12] tracking-[-0.02em] text-[#3E1A08]"
      >
        {title}
      </motion.h2>

      {ornament ? <Ornament icon={ornament} /> : null}

      {subtitle ? (
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="mt-4 max-w-2xl font-medium text-sm leading-relaxed tracking-[0.02em] text-[#8A5A3C] sm:text-base"
        >
          {subtitle}
        </motion.p>
      ) : null}
    </div>
  );
}