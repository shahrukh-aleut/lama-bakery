import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Phone, User } from "lucide-react";
import PageShell from "../components/PageShell";
import AddressFields from "../components/AddressFields";
import { useShop } from "../context/ShopContext";
import { EMPTY_ADDRESS, addressText, onlyDigits } from "../lib/address";
import { rupees } from "../lib/format";
import { card, input, primaryButton, secondaryButton } from "../lib/ui";

const date = (value) =>
  value ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "-";

/* The customer's own details: contact, addresses and order summary */
export default function Profile() {
  const { request, logout, updateUser } = useShop();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [editing, setEditing] = useState(false);
  const [details, setDetails] = useState({ name: "", phone: "" });
  const [addressForm, setAddressForm] = useState(null); // null | {id?, ...fields}
  const [photoFailed, setPhotoFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    const [me, list] = await Promise.all([request("/customer/profile"), request("/customer/addresses")]);
    setProfile(me.data);
    setAddresses(list.data);
    updateUser({ name: me.data.name, phone: me.data.phone });
  }, [request, updateUser]);

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, [load]);

  const run = async (task, done) => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await task();
      await load();
      setMessage(done);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const saveDetails = async (e) => {
    e.preventDefault();
    const body = { name: details.name, ...(details.phone ? { phone: details.phone } : {}) };
    if (await run(() => request("/customer/profile", { method: "PUT", body }), "Profile saved")) setEditing(false);
  };

  const saveAddress = async (e) => {
    e.preventDefault();
    const { id, fullName, phone, addressLine, landmark, city, state, pincode } = addressForm;
    const body = { fullName, phone, addressLine, landmark: landmark || "", city, state, pincode };
    const saved = await run(
      () => request(id ? `/customer/addresses/${id}` : "/customer/addresses", { method: id ? "PUT" : "POST", body }),
      "Address saved"
    );
    if (saved) setAddressForm(null);
  };

  const removeAddress = (address) => {
    if (!window.confirm(`Delete the address "${address.addressLine}"?`)) return;
    run(() => request(`/customer/addresses/${address.id}`, { method: "DELETE" }), "Address deleted");
  };

  if (!profile) {
    return (
      <PageShell title="My Profile" width="max-w-4xl">
        <p className="text-text-light" role={error ? "alert" : undefined}>{error || "Loading your profile..."}</p>
      </PageShell>
    );
  }

  return (
    <PageShell title="My Profile" width="max-w-4xl">
      {message && <p role="status" className="mb-4 rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-semibold text-green-800">{message}</p>}
      {error && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}

      <div className="space-y-6">
        <section className={card}>
          <div className="flex flex-wrap items-center gap-4">
            {profile.profileImage && !photoFailed ? (
              <img src={profile.profileImage} alt="" referrerPolicy="no-referrer" onError={() => setPhotoFailed(true)} className="h-16 w-16 rounded-full border border-bakery object-cover" />
            ) : (
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FBEEDD] text-[#6B3012]">
                <User className="h-7 w-7" aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="font-heading text-xl font-bold text-cocoa [overflow-wrap:anywhere]">{profile.name}</p>
              <p className="text-xs text-text-light">
                Signed in with {profile.googleId ? "Google" : "email OTP"} · Member since {date(profile.createdAt)}
              </p>
            </div>
          </div>

          {editing ? (
            <form onSubmit={saveDetails} className="mt-5 grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-semibold text-cocoa">
                Name
                <input required minLength={2} maxLength={150} value={details.name} onChange={(e) => setDetails((d) => ({ ...d, name: e.target.value }))} className={`${input} mt-1 font-normal`} />
              </label>
              <label className="text-sm font-semibold text-cocoa">
                Phone number
                <input pattern="[0-9]{10,15}" inputMode="numeric" value={details.phone} onChange={(e) => setDetails((d) => ({ ...d, phone: onlyDigits(e.target.value, 15) }))} className={`${input} mt-1 font-normal`} />
              </label>
              <div className="flex flex-wrap gap-3 sm:col-span-2">
                <button type="submit" disabled={busy} className={primaryButton}>Save</button>
                <button type="button" disabled={busy} onClick={() => setEditing(false)} className={secondaryButton}>Cancel</button>
              </div>
            </form>
          ) : (
            <>
              <dl className="mt-5 space-y-3 text-sm">
                <Detail icon={<Mail className="h-4 w-4" aria-hidden="true" />} label="Email" value={profile.email} />
                <Detail icon={<Phone className="h-4 w-4" aria-hidden="true" />} label="Phone" value={profile.phone || "Not added yet"} />
              </dl>
              <button
                type="button"
                onClick={() => {
                  setDetails({ name: profile.name, phone: profile.phone || "" });
                  setEditing(true);
                }}
                className={`${secondaryButton} mt-5`}
              >
                Edit profile
              </button>
            </>
          )}
        </section>

        <section className="grid grid-cols-2 gap-4">
          <Link to="/orders" className={`${card} block text-center`}>
            <span className="block font-heading text-2xl font-bold text-cocoa">{profile.stats.totalOrders}</span>
            <span className="text-sm text-text-light">Orders · View all</span>
          </Link>
          <div className={`${card} text-center`}>
            <span className="block font-heading text-2xl font-bold text-cocoa">{rupees(profile.stats.totalSpent)}</span>
            <span className="text-sm text-text-light">Total paid</span>
          </div>
        </section>

        <section className={card}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold text-cocoa">My addresses</h2>
            {!addressForm && (
              <button type="button" onClick={() => setAddressForm({ ...EMPTY_ADDRESS, fullName: profile.name, phone: profile.phone || "" })} className={secondaryButton}>
                Add address
              </button>
            )}
          </div>

          {addressForm && (
            <form onSubmit={saveAddress} className="mb-5 space-y-4 rounded-xl border border-bakery p-4">
              <h3 className="text-sm font-bold text-cocoa">{addressForm.id ? "Edit address" : "New address"}</h3>
              <AddressFields value={addressForm} onChange={setAddressForm} />
              <div className="flex flex-wrap gap-3">
                <button type="submit" disabled={busy} className={primaryButton}>Save address</button>
                <button type="button" disabled={busy} onClick={() => setAddressForm(null)} className={secondaryButton}>Cancel</button>
              </div>
            </form>
          )}

          {addresses.length === 0 ? (
            !addressForm && <p className="text-sm text-text-light">No address saved yet.</p>
          ) : (
            <ul className="space-y-3">
              {addresses.map((a) => (
                <li key={a.id} className="rounded-xl border border-bakery p-4 text-sm">
                  <p className="font-bold text-cocoa">
                    {a.fullName} · {a.phone}
                    {a.isDefault && <span className="ml-2 rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700">Default</span>}
                  </p>
                  <p className="mt-1">{addressText(a)}</p>
                  <div className="mt-2 flex flex-wrap gap-4 text-xs font-bold">
                    <button type="button" onClick={() => setAddressForm(a)} className="min-h-[36px] text-chocolate">Edit</button>
                    {!a.isDefault && (
                      <button type="button" disabled={busy} onClick={() => run(() => request(`/customer/addresses/${a.id}/default`, { method: "PATCH" }), "Default address changed")} className="min-h-[36px] text-chocolate">
                        Make default
                      </button>
                    )}
                    <button type="button" disabled={busy} onClick={() => removeAddress(a)} className="min-h-[36px] text-red-600">Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <button
          type="button"
          onClick={() => {
            logout();
            navigate("/login", { replace: true });
          }}
          className={secondaryButton}
        >
          Log out
        </button>
      </div>
    </PageShell>
  );
}

function Detail({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-[#6B3012]">{icon}</span>
      <div className="min-w-0">
        <dt className="text-xs font-semibold text-text-light">{label}</dt>
        <dd className="font-medium text-cocoa [overflow-wrap:anywhere]">{value}</dd>
      </div>
    </div>
  );
}
