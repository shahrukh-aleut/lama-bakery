import { Link } from "react-router-dom";
import { Eye } from "lucide-react";
import AdminShell from "./AdminShell";
import { useAdmin } from "./useAdmin";
import { useAdminData, useListParams, useValidPage } from "./hooks";
import { Badge, DataTable, ErrorNote, Pagination, RefreshButton, SearchBox } from "./widgets";

const PAGE_SIZE = 10;

export default function CustomerManagement() {
  const admin = useAdmin();
  const { page, get, update } = useListParams();
  const search = get("search");
  const query = new URLSearchParams({ page, limit: PAGE_SIZE, ...(search ? { search } : {}) });
  const { data, pagination, error, loading, updatedAt, reload } = useAdminData(admin, `/admin/customers?${query}`);
  useValidPage(page, pagination, update);
  const start = ((pagination?.page || 1) - 1) * PAGE_SIZE;

  return (
    <AdminShell title="Customers" admin={admin} actions={<RefreshButton onClick={reload} loading={loading} updatedAt={updatedAt} />}>
      <div className="mb-4">
        <SearchBox value={search} onSearch={(value) => update({ search: value, page: 1 })} placeholder="Name, email or phone" label="Search customers" />
      </div>
      <ErrorNote>{error}</ErrorNote>

      {!data ? (
        !error && <p className="text-text-light">Loading customers...</p>
      ) : (
        <DataTable
          rows={data}
          empty="No customers found."
          columns={[
            { header: "#", cell: (_, i) => start + i + 1 },
            {
              header: "Customer",
              cell: (c) => (
                <span className="block min-w-0 [overflow-wrap:anywhere]">
                  <span className="block font-bold">{c.name}</span>
                  <span className="block text-xs text-text-light">{c.email}</span>
                </span>
              ),
            },
            { header: "Phone", cell: (c) => c.phone || "-" },
            { header: "Orders", cell: (c) => c.orderCount },
            { header: "Joined", cell: (c) => new Date(c.createdAt).toLocaleDateString("en-IN") },
            { header: "Status", cell: (c) => <Badge tone={c.status === "ACTIVE" ? "green" : "red"}>{c.status === "ACTIVE" ? "Active" : c.status}</Badge> },
            {
              header: "Action",
              cell: (c) => (
                <Link to={`/admin/customers/${c.id}`} aria-label={`View ${c.name}`} className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#D8901C] px-4 text-xs font-bold text-white hover:bg-[#B87614]">
                  <Eye className="h-4 w-4" aria-hidden="true" /> View
                </Link>
              ),
            },
          ]}
        />
      )}
      <Pagination pagination={pagination} onPage={(n) => update({ page: n })} />
    </AdminShell>
  );
}
