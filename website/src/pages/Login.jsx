import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import PageShell from "../components/PageShell";
import { auth, googleProvider, signInWithPopup, signOut } from "../lib/firebase";
import { api } from "../lib/api";
import { useShop } from "../context/ShopContext";
import { useShopConfig } from "../lib/config";
import { card, input, primaryButton, secondaryButton } from "../lib/ui";

const FIREBASE_ERRORS = {
  "auth/popup-blocked": "Your browser blocked the Google popup. Allow popups and try again.",
  "auth/unauthorized-domain": "Google sign-in is not enabled for this website address.",
  "auth/operation-not-allowed": "Google sign-in is not enabled yet.",
  "auth/network-request-failed": "Network problem. Check your connection and try again.",
};

// Closing the popup is not an error worth showing.
const CANCELLED = ["auth/popup-closed-by-user", "auth/cancelled-popup-request"];

export default function Login() {
  const { session, login } = useShop();
  const { otpLogin } = useShopConfig();
  const navigate = useNavigate();
  const from = useLocation().state?.from;
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const finish = (data) => {
    login(data);
    if (from) navigate(from, { replace: true });
  };

  const run = async (task) => {
    setBusy(true);
    setError("");
    try {
      await task();
    } catch (err) {
      if (!CANCELLED.includes(err.code)) {
        setError(FIREBASE_ERRORS[err.code] || (err.code ? "Google sign-in failed." : err.message));
      }
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = () =>
    run(async () => {
      const result = await signInWithPopup(auth, googleProvider);
      try {
        const idToken = await result.user.getIdToken();
        const { data } = await api("/auth/google", { method: "POST", body: { idToken } });
        finish(data);
      } finally {
        // Only the backend login is kept.
        await signOut(auth).catch(() => undefined);
      }
    });

  const sendOtp = () =>
    run(async () => {
      await api("/auth/otp/request", { method: "POST", body: { email } });
      setOtp("");
      setOtpSent(true);
    });

  const verifyOtp = () =>
    run(async () => {
      const { data } = await api("/auth/otp/verify", { method: "POST", body: { email, otp } });
      finish(data);
    });

  if (session) return <Navigate to={from || "/profile"} replace />;

  return (
    <PageShell width="max-w-lg">
      <div className={`${card} text-center sm:p-10`}>
            <h1 className="font-heading text-2xl font-bold text-cocoa sm:text-3xl">
              Sign in to Lama Bakery
            </h1>
            <p className="mt-2 text-sm text-text-light">No password needed.</p>

            <button type="button" onClick={handleGoogle} disabled={busy} className={`${secondaryButton} mt-8 w-full !bg-white`}>
              <FcGoogle size={20} aria-hidden="true" />
              Continue with Google
            </button>

            {otpLogin && (
            <>
            <p className="my-5 text-xs font-bold uppercase tracking-widest text-text-light">or</p>

            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (otpSent) verifyOtp();
                else sendOtp();
              }}
            >
              <input
                type="email"
                required
                value={email}
                disabled={otpSent}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                aria-label="Email address"
                autoComplete="email"
                className={input}
              />
              {otpSent && (
                <input
                  type="text"
                  required
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="6-digit OTP"
                  aria-label="OTP"
                  autoComplete="one-time-code"
                  autoFocus
                  className={`${input} text-center tracking-[0.4em]`}
                />
              )}
              <button type="submit" disabled={busy} className={`${primaryButton} w-full`}>
                {busy ? "Please wait..." : otpSent ? "Verify and sign in" : "Email me an OTP"}
              </button>
            </form>

            {otpSent && (
              <div className="mt-4 flex justify-center gap-5 text-xs font-semibold text-chocolate">
                <button type="button" disabled={busy} onClick={sendOtp}>Resend OTP</button>
                <button type="button" disabled={busy} onClick={() => { setOtpSent(false); setError(""); }}>
                  Change email
                </button>
              </div>
            )}
            </>
            )}

        {error && (
          <p role="alert" className="mt-4 text-sm font-medium text-red-700">{error}</p>
        )}
      </div>
    </PageShell>
  );
}
