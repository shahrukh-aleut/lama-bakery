import { useState } from "react";
import AdminShell from "./AdminShell";
import ProductForm from "./ProductForm";
import { useAdmin } from "./useAdmin";
import { useAdminData, useListParams, useValidPage } from "./hooks";
import { Badge, DataTable, ErrorNote, Pagination, RefreshButton, SearchBox } from "./widgets";
import { imageUrl } from "../lib/api";
import { activeVariants, rupees, sortedImages, weight } from "../lib/format";
import { useToast } from "../components/ui/Toast";
import { primaryButton, secondaryButton } from "../lib/ui";

const PAGE_SIZE = 10;
const TABS = [["ACCESSORIES", "Accessories"], ["CAKES", "Cakes"], ["ALL", "All"]];

const priceLabel = (p) =>
  p.category === "CAKES"
    ? activeVariants(p).map((v) => `${weight(v.weightGrams)}: ${rupees(v.price)}`).join(" · ") || "No weights"
    : rupees(p.price);

export default function ProductManagement() {
  const admin = useAdmin();
  const showToast = useToast();
  const { page, get, update } = useListParams();
  const category = TABS.some(([value]) => value === get("category")) ? get("category") : "ACCESSORIES";
  const search = get("search");
  const query = new URLSearchParams({ page, limit: PAGE_SIZE, ...(search ? { search } : {}), ...(category === "ALL" ? {} : { category }) });
  const { data, pagination, error, loading, updatedAt, reload, setError } = useAdminData(admin, `/admin/products?${query}`);
  useValidPage(page, pagination, update);
  const [editing, setEditing] = useState(null); // null | "new" | product
  const start = ((pagination?.page || 1) - 1) * PAGE_SIZE;

  const toggle = async (product) => {
    try {
      await admin.request(`/admin/products/${product.id}/status`, { method: "PATCH", body: { isActive: !product.isActive } });
      await reload();
    } catch (err) {
      setError(err.message);
    }
  };

  const close = () => {
    setEditing(null);
    reload();
  };

  return (
    <AdminShell
      title="Products"
      admin={admin}
      actions={
        <>
          <RefreshButton onClick={reload} loading={loading} updatedAt={updatedAt} />
          <button type="button" onClick={() => setEditing("new")} className={primaryButton}>Add product</button>
        </>
      }
    >
      <div className="mb-4 flex flex-wrap items-center gap-3">
        {TABS.map(([value, label]) => (
          <button key={value} type="button" aria-pressed={category === value} onClick={() => update({ category: value, page: 1 })} className={category === value ? primaryButton : secondaryButton}>
            {label}
          </button>
        ))}
        <span className="flex-1" />
        <SearchBox value={search} onSearch={(value) => update({ search: value, page: 1 })} placeholder="Search product name" label="Search products" />
      </div>

      <ErrorNote>{error}</ErrorNote>

      {editing && (
        <ProductForm
          key={editing === "new" ? "new" : editing.id}
          product={editing === "new" ? null : editing}
          defaultCategory={category === "ALL" ? "ACCESSORIES" : category}
          request={admin.request}
          onClose={close}
          onSaved={(message) => {
            showToast(message);
            close();
          }}
        />
      )}

      {!data ? (
        !error && <p className="text-text-light">Loading products...</p>
      ) : (
        <DataTable
          rows={data}
          empty="No products found."
          columns={[
            { header: "#", cell: (_, i) => start + i + 1 },
            { header: "Image", cell: (p) => <img src={imageUrl(sortedImages(p)[0]?.imageUrl)} alt="" loading="lazy" className="h-12 w-12 rounded-lg object-cover" /> },
            { header: "Product", cell: (p) => <span className="font-semibold [overflow-wrap:anywhere]">{p.name}</span> },
            { header: "Price", cell: (p) => <span className="text-text-light">{priceLabel(p)}</span> },
            { header: "Status", cell: (p) => <Badge tone={p.isActive ? "green" : "gray"}>{p.isActive ? "Active" : "Hidden"}</Badge> },
            {
              header: "Actions",
              cell: (p) => (
                <span className="inline-flex gap-2 whitespace-nowrap">
                  <button type="button" onClick={() => setEditing(p)} className="min-h-[38px] rounded-xl bg-[#D8901C] px-4 text-xs font-bold text-white hover:bg-[#B87614]">Edit</button>
                  <button type="button" onClick={() => toggle(p)} className="min-h-[38px] rounded-xl border border-[#EAD5BC] px-4 text-xs font-bold">{p.isActive ? "Hide" : "Show"}</button>
                </span>
              ),
            },
          ]}
        />
      )}
      <Pagination pagination={pagination} onPage={(n) => update({ page: n })} />
    </AdminShell>
  );
}
