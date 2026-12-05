import { X } from "lucide-react";
import Modal from "./Modal";
import { primaryButton, secondaryButton } from "../lib/ui";

/*
 * A form in a popup. The title and the buttons stay in view while the fields
 * scroll, and nothing closes it in the middle of saving.
 */
export default function FormPopup({ title, submitLabel, busy, blocked = false, error, onSubmit, onClose, children }) {
  const dismiss = () => {
    if (!busy) onClose();
  };

  return (
    <Modal label={title} onClose={dismiss}>
      <form onSubmit={onSubmit}>
        <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#F0E2CF] bg-white px-4 py-3 sm:px-6">
          <h2 className="font-heading text-lg font-bold text-cocoa [overflow-wrap:anywhere]">{title}</h2>
          <button type="button" disabled={busy} onClick={dismiss} aria-label="Close popup" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-cocoa hover:bg-[#FBF0DD] disabled:opacity-40">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        <div className="space-y-4 px-4 py-4 sm:px-6">{children}</div>

        <footer className="sticky bottom-0 z-10 border-t border-[#F0E2CF] bg-white px-4 py-3 sm:px-6">
          {error && <p role="alert" className="mb-2 text-sm font-medium text-red-700">{error}</p>}
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={busy || blocked} className={primaryButton}>{busy ? "Saving..." : submitLabel}</button>
            <button type="button" disabled={busy} onClick={dismiss} className={secondaryButton}>Close</button>
          </div>
        </footer>
      </form>
    </Modal>
  );
}
