import { Plus } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/**
 * FaqItem — accessible single-open accordion row.
 * Gold badge number, plus→cross icon, gold left border when open.
 */
export default function FaqItem({ index, question, answer, isOpen, onToggle }) {
  const reduce = useReducedMotion();
  const panelId = `faq-panel-${index}`;
  const buttonId = `faq-button-${index}`;

  return (
    <div
      className={`group overflow-hidden rounded-2xl border bg-white transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 sm:rounded-[16px] ${
        isOpen
          ? "border-l-[3px] border-l-[#D4A055] border-y-[#EAD5BC] border-r-[#EAD5BC] shadow-[0_12px_32px_rgba(62,26,8,0.14)]"
          : "border-[#EAD5BC] shadow-[0_4px_12px_rgba(62,26,8,0.08)] hover:border-[#D4A055] hover:shadow-[0_12px_32px_rgba(62,26,8,0.14)]"
      }`}
    >
      <h3>
        <button
          id={buttonId}
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={panelId}
          className="flex w-full items-center gap-3 px-4 py-4 text-left sm:gap-4 sm:px-6"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FBEEDD] text-[11px] font-bold text-[#B8863B] transition-colors duration-300 group-hover:bg-gold-gradient group-hover:text-white sm:h-9 sm:w-9 sm:text-xs">
            Q{index + 1}
          </span>

          <span className="min-w-0 flex-1 text-sm font-semibold leading-snug text-[#3E1A08] sm:text-base">
            {question}
          </span>

          <motion.span
            animate={{ rotate: isOpen ? 135 : 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
              isOpen ? "bg-[#D4A055] text-white" : "bg-[#FBEEDD] text-[#6B3012]"
            }`}
            aria-hidden="true"
          >
            <Plus className="h-4 w-4" strokeWidth={2.6} />
          </motion.span>
        </button>
      </h3>

      <AnimatePresence initial={false}>
        {isOpen ? (
          <motion.div
            id={panelId}
            role="region"
            aria-labelledby={buttonId}
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="px-4 pb-4 text-xs leading-relaxed text-[#8A5A3C] sm:px-6 sm:pb-5 sm:text-sm">
              {answer}
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}