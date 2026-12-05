import { useEffect, useRef } from "react";

/*
 * A popup window over the page. The native dialog keeps keyboard focus inside,
 * and focus returns to the button that opened it. A click outside does not close
 * it, so typed details are never lost by accident.
 */
export default function Modal({ label, onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    const root = document.documentElement;
    const before = root.style.overflow;
    dialog.showModal();
    dialog.focus(); // otherwise the close button opens with a focus ring
    root.style.overflow = "hidden"; // the page behind stays still
    return () => {
      root.style.overflow = before;
      dialog.close();
    };
  }, []);

  const dismiss = (event) => {
    event.preventDefault();
    onClose();
  };

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      aria-label={label}
      // closing the file chooser also sends "cancel", from the file field
      onCancel={(e) => {
        if (e.target === e.currentTarget) dismiss(e);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") dismiss(e);
      }}
      className="m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100vw-1.5rem)] max-w-2xl overflow-y-auto overscroll-contain rounded-2xl border border-[#F0E2CF] bg-white p-0 text-[#3E1A08] shadow-2xl outline-none backdrop:bg-black/55"
    >
      {children}
    </dialog>
  );
}
