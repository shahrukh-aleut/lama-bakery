import { useState } from "react";
import AdminShell from "./AdminShell";
import { useAdmin } from "./useAdmin";
import { Badge, ErrorNote, panel } from "./widgets";
import { useShopConfig } from "../lib/config";
import { input, primaryButton } from "../lib/ui";

const EMPTY = { currentPassword: "", newPassword: "", confirm: "" };
const FIELDS = [
  ["currentPassword", "Current password", "current-password"],
  ["newPassword", "New password", "new-password"],
  ["confirm", "Repeat new password", "new-password"],
];

export default function Settings() {
  const admin = useAdmin();
  const config = useShopConfig();
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setDone("");
    if (form.newPassword !== form.confirm) {
      setError("The two new passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      await admin.request("/admin/auth/change-password", {
        method: "POST",
        body: { currentPassword: form.currentPassword, newPassword: form.newPassword },
      });
      setForm(EMPTY);
      setDone("Password changed.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminShell title="Settings" admin={admin}>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <form onSubmit={submit} className={`${panel} space-y-4 p-5`}>
          <h2 className="text-lg font-bold">Change password</h2>
          {FIELDS.map(([name, label, autoComplete]) => (
            <label key={name} className="block text-sm font-semibold">
              {label}
              <input type="password" required minLength={name === "currentPassword" ? 1 : 8} autoComplete={autoComplete} value={form[name]} onChange={(e) => setForm((f) => ({ ...f, [name]: e.target.value }))} aria-label={label} className={`${input} mt-1 font-normal`} />
            </label>
          ))}
          <p className="text-xs text-text-light">At least 8 characters with a capital letter, a small letter, a number and a symbol.</p>
          <ErrorNote>{error}</ErrorNote>
          {done && <p role="status" className="text-sm font-semibold text-green-800">{done}</p>}
          <button type="submit" disabled={busy} className={primaryButton}>{busy ? "Saving..." : "Change password"}</button>
        </form>

        <section className={`${panel} p-5`}>
          <h2 className="mb-3 text-lg font-bold">Shop features</h2>
          <ul className="divide-y divide-[#F0E2CF] text-sm">
            {[
              ["Email OTP login", config.otpLogin, "Needs Gmail (SMTP) settings on the server"],
              ["Online payment (Razorpay)", config.onlinePayment, "Needs Razorpay keys on the server"],
              ["WhatsApp order messages", config.whatsappUpdates, "Needs Meta WhatsApp keys on the server"],
            ].map(([label, on, help]) => (
              <li key={label} className="flex items-center justify-between gap-3 py-3">
                <span>
                  <span className="block font-semibold">{label}</span>
                  {!on && <span className="block text-xs text-text-light">{help}</span>}
                </span>
                <Badge tone={on ? "green" : "gray"}>{on ? "On" : "Off"}</Badge>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </AdminShell>
  );
}
