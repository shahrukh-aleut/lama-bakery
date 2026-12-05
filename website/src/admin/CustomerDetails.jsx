import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Mail, Phone } from "lucide-react";
import AdminShell from "./AdminShell";
import { useAdmin } from "./useAdmin";
import { useAdminData, useListParams, useValidPage } from "./hooks";
import { Badge, DataTable, ErrorNote, Pagination, RefreshButton, StatusBadge, panel } from "./widgets";
import { addressText } from "../lib/address";
import { rupees } from "../lib/format";
import { primaryButton, secondaryButton } from "../lib/ui";

const PAGE_SIZE = 10;
const dateTime = (value) => (value ? new Date(value).toLocaleString("en-IN") : "Never");

/* The view page for one customer */
export default function CustomerDetails() {
  const { id } = useParams();
  const admin = useAdmin();
  const { page, update } = useListParams();
  const customerData = useAdminData(admin, `/admin/customers/${encodeURIComponent(id)}`);
  const orders = useAdminData(admin, `/admin/customers/${encodeURIComponent(id)}/orders?page=${page}&limit=${PAGE_SIZE}`);
  useValidPage(page, orders.pagination, update);
  const [busy, setBusy] = useState(false);
  const customer = customerData.data?.id === id ? customerData.data : null;
  const error = customerData.error || orders.error;
  const start = ((orders.pagination?.page || 1) - 1) * PAGE_SIZE;

  const reload = () => {
    customerData.reload();
    orders.reload();
  };

  const setStatus = async (status) => {
    if (status === "BLOCKED" && !window.confirm(`Block ${customer.name}? They will not be able to sign in or order.`)) return;
    setBusy(true);
    try {
      await admin.request(`/admin/customers/${customer.id}/status`, { method: "PATCH", body: { status } });
      await customerData.reload();
    } catch (err) {
      customerData.setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminShell title="Customer details" admin={admin} actions={<RefreshButton onClick={reload} loading={customerData.loading || orders.loading} updatedAt={customerData.updatedAt} />}>
      <Link to="/admin/customers" className="mb-4 inline-flex items-center gap-1 py-1 text-sm font-bold text-[#8A3F12]">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All customers
      </Link>
      <ErrorNote>{error}</ErrorNote>

      {!customer ? (
        !error && <p className="text-text-light">Loading...</p>
      ) : (
        <div className="space-y-5">
          <section className={`${panel} flex flex-wrap items-center gap-4 p-5`}>
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#F8DFA9] font-heading text-2xl font-bold text-[#6B3012]">
              {customer.name.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1 basis-56">
              <h2 className="flex flex-wrap items-center gap-2 font-heading text-xl font-bold [overflow-wrap:anywhere]">
                {customer.name}
                <Badge tone={customer.status === "ACTIVE" ? "green" : "red"}>{customer.status}</Badge>
              </h2>
              <p className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                <a href={`mailto:${customer.email}`} className="flex items-center gap-1.5 py-1 [overflow-wrap:anywhere]">
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" /> {customer.email}
                </a>
                {customer.phone ? (
                  <a href={`tel:${customer.phone}`} className="flex items-center gap-1.5 py-1">
                    <Phone className="h-4 w-4" aria-hidden="true" /> {customer.phone}
                  </a>
                ) : (
                  <span className="py-1 text-text-light">No phone added</span>
                )}
              </p>
              <p className="text-xs text-text-light">
                Signs in with {customer.googleId ? "Google" : "email OTP"} · Joined {dateTime(customer.createdAt)} · Last OTP login {dateTime(customer.lastLoginAt)}
              </p>
            </div>
            {customer.status === "ACTIVE" ? (
              <button type="button" disabled={busy} onClick={() => setStatus("BLOCKED")} className={`${secondaryButton} !text-red-700`}>Block customer</button>
            ) : (
              <button type="button" disabled={busy} onClick={() => setStatus("ACTIVE")} className={primaryButton}>Activate customer</button>
            )}
          </section>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Figure label="Total orders" value={customer.stats.totalOrders} />
            <Figure label="Total paid" value={rupees(customer.stats.totalSpent)} />
            <Figure label="Saved addresses" value={customer.addresses.length} />
          </div>

          <section className={`${panel} p-5`}>
            <h2 className="mb-3 text-lg font-bold">Addresses</h2>
            {customer.addresses.length === 0 ? (
              <p className="text-sm text-text-light">No address saved.</p>
            ) : (
              <ul className="grid gap-3 md:grid-cols-2">
                {customer.addresses.map((a) => (
                  <li key={a.id} className="rounded-xl border border-[#F0E2CF] p-3 text-sm">
                    <p className="flex flex-wrap items-center gap-2 font-bold">
                      {a.fullName} · {a.phone}
                      {a.isDefault && <Badge tone="green">Default</Badge>}
                    </p>
                    <p className="mt-1">{addressText(a)}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h2 className="mb-3 text-lg font-bold">Order history</h2>
            <DataTable
              rows={orders.data || []}
              empty={orders.loading ? "Loading orders..." : "No orders yet."}
              columns={[
                { header: "#", cell: (_, i) => start + i + 1 },
                { header: "Order #", cell: (o) => <Link to={`/admin/orders?search=${o.orderNumber}`} className="inline-block whitespace-nowrap py-1.5 font-semibold text-[#8A3F12]">{o.orderNumber}</Link> },
                { header: "Date", cell: (o) => dateTime(o.createdAt) },
                { header: "Status", cell: (o) => <StatusBadge status={o.orderStatus} /> },
                { header: "Payment", cell: (o) => `${o.paymentMethod === "COD" ? "COD" : "Online"} · ${o.paymentStatus.toLowerCase()}` },
                { header: "Total", cell: (o) => <strong>{rupees(o.totalAmount)}</strong> },
              ]}
            />
            <Pagination pagination={orders.pagination} onPage={(n) => update({ page: n })} />
          </section>
        </div>
      )}
    </AdminShell>
  );
}

function Figure({ label, value }) {
  return (
    <div className={`${panel} p-4 text-center`}>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm text-text-light">{label}</p>
    </div>
  );
}
