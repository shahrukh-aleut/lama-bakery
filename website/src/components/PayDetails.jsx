import { useState } from "react";
import { card } from "../lib/ui";

// Where customers can pay for an order by UPI or bank transfer.
export const PAYMENT = {
  upiId: "paytm.s3y0rt4@pty",
  accountName: "Lama Bakery",
  accountNumber: "50200033518268",
  accountType: "Current",
  bank: "HDFC Bank",
  ifsc: "HDFC0001468",
};

function Row({ label, value }) {
  const [copied, setCopied] = useState(false);
  const copy = () =>
    navigator.clipboard?.writeText(value).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    });
  return (
    <div className="flex items-center justify-between gap-3 border-b border-bakery py-2 text-sm last:border-0">
      <div className="min-w-0">
        <p className="text-xs text-text-light">{label}</p>
        <p className="break-all font-semibold text-cocoa">{value}</p>
      </div>
      <button type="button" onClick={copy} className="shrink-0 text-xs font-bold text-chocolate underline">
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

export default function PayDetails({ orderNumber }) {
  return (
    <section className={`${card} mb-5`} aria-label="Payment details">
      <h2 className="font-heading text-lg font-bold text-cocoa">Pay for your order</h2>
      <p className="mt-1 text-sm text-text-light">
        Scan the QR with any UPI app, or transfer to our bank account. Please send the payment
        screenshot on WhatsApp{orderNumber ? ` with order number ${orderNumber}` : ""}.
      </p>
      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        <div className="text-center">
          <img
            src="/assets/upi-qr.jpg"
            alt="Lama Bakery UPI QR code"
            className="mx-auto w-full max-w-[260px] rounded-xl border border-bakery"
          />
          <Row label="UPI ID" value={PAYMENT.upiId} />
        </div>
        <div>
          <Row label="Account name" value={PAYMENT.accountName} />
          <Row label="Account number" value={PAYMENT.accountNumber} />
          <Row label="IFSC" value={PAYMENT.ifsc} />
          <Row label="Bank" value={`${PAYMENT.bank} (${PAYMENT.accountType})`} />
        </div>
      </div>
    </section>
  );
}
