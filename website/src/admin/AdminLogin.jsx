import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PageShell from "../components/PageShell";
import { api } from "../lib/api";
import { saveSession } from "../lib/session";
import { card, input, primaryButton } from "../lib/ui";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api("/admin/auth/login", { method: "POST", body: form });
      saveSession("admin", { token: data.token, user: data.user });
      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <PageShell width="max-w-md">
      <form onSubmit={submit} className={`${card} space-y-4`}>
        <h1 className="text-center font-heading text-2xl font-bold text-cocoa">Admin Login</h1>
        <input type="email" required autoComplete="username" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="Admin email" aria-label="Admin email" className={input} />
        <input type="password" required autoComplete="current-password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} placeholder="Password" aria-label="Password" className={input} />
        <button type="submit" disabled={busy} className={`${primaryButton} w-full`}>
          {busy ? "Signing in..." : "Sign in"}
        </button>
        {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
      </form>
    </PageShell>
  );
}
