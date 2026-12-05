import { useState } from "react";
import FormPopup from "./FormPopup";
import { input } from "../lib/ui";

/* YYYY-MM-DD in local time, for date inputs */
const day = (value) => (value ? new Date(value).toLocaleDateString("en-CA") : "");
const nextMonth = () => day(Date.now() + 30 * 24 * 60 * 60 * 1000);
const text = (value) => (value == null ? "" : String(Number(value)));

/* Create a coupon, or edit one */
export default function CouponForm({ coupon, request, onSaved, onClose }) {
  const [form, setForm] = useState(() => ({
    code: coupon?.code || "",
    discountType: coupon?.discountType || "PERCENTAGE",
    discountValue: text(coupon?.discountValue),
    minimumOrderAmount: text(coupon?.minimumOrderAmount ?? 0),
    maximumDiscount: text(coupon?.maximumDiscount),
    usageLimit: coupon?.usageLimit == null ? "" : String(coupon.usageLimit),
    perUserLimit: String(coupon?.perUserLimit ?? 1),
    startDate: day(coupon?.startDate) || day(Date.now()),
    expiryDate: coupon ? day(coupon.expiryDate) : nextMonth(),
    isActive: coupon?.isActive ?? true,
  }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const percent = form.discountType === "PERCENTAGE";
  const set = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    // An empty limit means "no limit": omit it when creating, clear it when editing
    const optional = (value) => (value === "" || value == null ? (coupon ? null : undefined) : Number(value));
    const body = {
      discountType: form.discountType,
      discountValue: Number(form.discountValue),
      minimumOrderAmount: Number(form.minimumOrderAmount || 0),
      maximumDiscount: optional(percent ? form.maximumDiscount : ""),
      usageLimit: optional(form.usageLimit),
      perUserLimit: Number(form.perUserLimit || 1),
      startDate: new Date(`${form.startDate}T00:00:00`).toISOString(),
      expiryDate: new Date(`${form.expiryDate}T23:59:59`).toISOString(),
      isActive: form.isActive,
      ...(coupon ? {} : { code: form.code }),
    };
    try {
      await request(coupon ? `/admin/coupons/${coupon.id}` : "/admin/coupons", {
        method: coupon ? "PUT" : "POST",
        body,
      });
      onSaved(`Coupon ${coupon?.code || form.code} saved`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <FormPopup
      title={coupon ? `Edit ${coupon.code}` : "Add coupon"}
      submitLabel="Save coupon"
      busy={busy}
      error={error}
      onSubmit={submit}
      onClose={onClose}
    >
      <div className="grid items-end gap-4 sm:grid-cols-3">
        <Field label="Coupon code">
          <input required minLength={3} maxLength={50} pattern="[A-Z0-9_\-]+" title="Letters and numbers, no spaces" disabled={Boolean(coupon)} value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase().replace(/\s/g, "") }))} placeholder="DIWALI10" aria-label="Coupon code" className={`${input} mt-1 font-normal`} />
        </Field>
        <Field label="Discount type">
          <select value={form.discountType} onChange={set("discountType")} aria-label="Discount type" className={`${input} mt-1 font-normal`}>
            <option value="PERCENTAGE">Percentage (%)</option>
            <option value="FIXED">Fixed amount (₹)</option>
          </select>
        </Field>
        <Field label={percent ? "Discount (%)" : "Discount (₹)"}>
          <input type="number" required min={1} max={percent ? 100 : undefined} step="0.01" value={form.discountValue} onChange={set("discountValue")} aria-label="Discount" className={`${input} mt-1 font-normal`} />
        </Field>
        <Field label="Minimum order (₹)">
          <input type="number" min={0} step="0.01" value={form.minimumOrderAmount} onChange={set("minimumOrderAmount")} aria-label="Minimum order" className={`${input} mt-1 font-normal`} />
        </Field>
        {percent && (
          <Field label="Maximum discount (₹)">
            <input type="number" min={1} step="0.01" value={form.maximumDiscount} onChange={set("maximumDiscount")} placeholder="No limit" aria-label="Maximum discount" className={`${input} mt-1 font-normal`} />
          </Field>
        )}
        <Field label="Total uses (all customers)">
          <input type="number" min={1} step={1} value={form.usageLimit} onChange={set("usageLimit")} placeholder="No limit" aria-label="Total uses" className={`${input} mt-1 font-normal`} />
        </Field>
        <Field label="Uses per customer">
          <input type="number" required min={1} step={1} value={form.perUserLimit} onChange={set("perUserLimit")} aria-label="Uses per customer" className={`${input} mt-1 font-normal`} />
        </Field>
        <Field label="Starts on">
          <input type="date" required value={form.startDate} onChange={set("startDate")} aria-label="Starts on" className={`${input} mt-1 font-normal`} />
        </Field>
        <Field label="Ends on">
          <input type="date" required min={form.startDate} value={form.expiryDate} onChange={set("expiryDate")} aria-label="Ends on" className={`${input} mt-1 font-normal`} />
        </Field>
      </div>

      <label className="flex min-h-[40px] items-center gap-2 text-sm font-semibold text-cocoa">
        <input type="checkbox" className="h-5 w-5" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} />
        Active (customers can see and use it)
      </label>

    </FormPopup>
  );
}

function Field({ label, children }) {
  return (
    <label className="block text-sm font-semibold text-cocoa">
      {label}
      {children}
    </label>
  );
}
