import { useState } from "react";
import AdminShell from "./AdminShell";
import CouponForm from "./CouponForm";
import { useAdmin } from "./useAdmin";
import { useAdminData, useListParams, useValidPage } from "./hooks";
import { Badge, ErrorNote, Pagination, RefreshButton, SearchBox, panel } from "./widgets";
import { couponState } from "./couponState";
import { useToast } from "../components/ui/Toast";
import { couponText, shortDate } from "../lib/coupon";
import { primaryButton, secondaryButton } from "../lib/ui";

const PAGE_SIZE = 10;

export default function CouponManagement() {
  const admin = useAdmin();
  const showToast = useToast();
  const { page, get, update } = useListParams();
  const search = get("search");
  const query = new URLSearchParams({ page, limit: PAGE_SIZE, ...(search ? { search } : {}) });
  const { data, pagination, error, loading, updatedAt, reload, setError } = useAdminData(admin, `/admin/coupons?${query}`);
  useValidPage(page, pagination, update);
  const [editing, setEditing] = useState(null); // null | "new" | coupon
  const [busyId, setBusyId] = useState("");
  const start = ((pagination?.page || 1) - 1) * PAGE_SIZE;

  const change = async (coupon, options) => {
    setBusyId(coupon.id);
    try {
      await admin.request(`/admin/coupons/${coupon.id}`, options);
      await reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  };

  return (
    <AdminShell
      title="Coupons"
      admin={admin}
      actions={
        <>
          <RefreshButton onClick={reload} loading={loading} updatedAt={updatedAt} />
          <button type="button" onClick={() => setEditing("new")} className={primaryButton}>Add coupon</button>
        </>
      }
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-text-light">Live coupons are shown to customers in their cart and at checkout.</p>
        <SearchBox value={search} onSearch={(value) => update({ search: value, page: 1 })} placeholder="Search coupon code" label="Search coupons" />
      </div>

      <ErrorNote>{error}</ErrorNote>

      {editing && (
        <CouponForm
          key={editing === "new" ? "new" : editing.id}
          coupon={editing === "new" ? null : editing}
          request={admin.request}
          onClose={() => setEditing(null)}
          onSaved={(message) => {
            showToast(message);
            setEditing(null);
            reload();
          }}
        />
      )}

      {!data ? (
        !error && <p className="text-text-light">Loading coupons...</p>
      ) : data.length === 0 ? (
        <p className={`${panel} p-10 text-center text-text-light`}>{search ? "No coupons found." : "No coupons yet."}</p>
      ) : (
        <ul className="space-y-4">
          {data.map((c, i) => {
            const [label, tone] = couponState(c);
            return (
              <li key={c.id} className={`${panel} p-5`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="text-sm text-text-light">#{start + i + 1}</span>
                    <span className="font-mono text-lg font-bold [overflow-wrap:anywhere]">{c.code}</span>
                  </span>
                  <Badge tone={tone}>{label}</Badge>
                </div>
                <p className="mt-1 text-sm">{couponText(c)}</p>
                <p className="mt-1 text-xs text-text-light">
                  {c.startDate ? shortDate(c.startDate) : "Now"} to {c.expiryDate ? shortDate(c.expiryDate) : "no end"} · Used {c.usedCount}
                  {c.usageLimit != null ? ` of ${c.usageLimit}` : ""} · {c.perUserLimit} per customer
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button type="button" onClick={() => setEditing(c)} className={secondaryButton}>Edit</button>
                  <button type="button" disabled={busyId === c.id} onClick={() => change(c, { method: "PUT", body: { isActive: !c.isActive } })} className={secondaryButton}>
                    {c.isActive ? "Turn off" : "Turn on"}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() => {
                      if (window.confirm(`Delete coupon ${c.code}? This cannot be undone.`)) change(c, { method: "DELETE" });
                    }}
                    className={`${secondaryButton} !text-red-700`}
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Pagination pagination={pagination} onPage={(n) => update({ page: n })} />
    </AdminShell>
  );
}
