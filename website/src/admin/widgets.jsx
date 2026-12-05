import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, RefreshCw, Search } from "lucide-react";
import { input } from "../lib/ui";

export const panel = "rounded-2xl border border-[#F0E2CF] bg-white shadow-[0_2px_12px_rgba(74,32,8,0.06)]";

const control =
  "inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-[#EAD5BC] bg-white px-4 text-sm font-bold text-[#4A2008] transition-colors hover:bg-[#FBF0DD] disabled:cursor-not-allowed disabled:opacity-50";

export function RefreshButton({ onClick, loading, updatedAt }) {
  return (
    <span className="flex items-center gap-2">
      {updatedAt && (
        <span className="hidden text-xs text-text-light sm:inline">
          Updated {updatedAt.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}
        </span>
      )}
      <button type="button" onClick={onClick} disabled={loading} className={control}>
        <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
        Refresh
      </button>
    </span>
  );
}

/* Page numbers around the current page, with gaps */
const pageList = (page, total) => {
  const near = [1, total, page - 1, page, page + 1].filter((n) => n >= 1 && n <= total);
  const sorted = [...new Set(near)].sort((a, b) => a - b);
  return sorted.flatMap((n, i) => (i && n - sorted[i - 1] > 1 ? [`gap${n}`, n] : [n]));
};

export function Pagination({ pagination, onPage }) {
  if (!pagination || pagination.total === 0) return null;
  const { page, limit, total, totalPages } = pagination;
  const first = (page - 1) * limit + 1;

  return (
    <nav aria-label="Pagination" className="mt-5 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-text-light">
        Showing {first}–{Math.min(page * limit, total)} of {total}
      </p>
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => onPage(page - 1)} className={control}>
            <ChevronLeft className="h-4 w-4" />
          </button>
          {pageList(page, totalPages).map((n) =>
            typeof n === "string" ? (
              <span key={n} className="px-1 text-text-light">…</span>
            ) : (
              <button
                key={n}
                type="button"
                aria-label={`Page ${n}`}
                aria-current={n === page ? "page" : undefined}
                onClick={() => onPage(n)}
                className={n === page ? `${control} !border-[#D8901C] !bg-[#D8901C] !text-white` : control}
              >
                {n}
              </button>
            )
          )}
          <button type="button" aria-label="Next page" disabled={page >= totalPages} onClick={() => onPage(page + 1)} className={control}>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </nav>
  );
}

/* Searches shortly after typing stops */
export function SearchBox({ value, onSearch, placeholder, label }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  useEffect(() => {
    if (text.trim() === value) return undefined;
    const timer = window.setTimeout(() => onSearch(text.trim()), 350);
    return () => window.clearTimeout(timer);
  }, [text, value, onSearch]);

  return (
    <span className="relative block w-full sm:w-72">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-light" aria-hidden="true" />
      <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} aria-label={label} className={`${input} !pl-9`} />
    </span>
  );
}

const TONES = {
  green: "bg-green-100 text-green-800",
  amber: "bg-amber-100 text-amber-800",
  red: "bg-red-100 text-red-700",
  gray: "bg-gray-100 text-gray-600",
};

export function Badge({ tone = "gray", children }) {
  return <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${TONES[tone]}`}>{children}</span>;
}

export const ORDER_STATUS = {
  PENDING: ["Pending", "red"],
  CONFIRMED: ["Confirmed", "amber"],
  PROCESSING: ["Processing", "amber"],
  READY_FOR_DELIVERY: ["Ready", "amber"],
  OUT_FOR_DELIVERY: ["Out for delivery", "amber"],
  DELIVERED: ["Delivered", "green"],
  CANCELLED: ["Cancelled", "gray"],
};

export function StatusBadge({ status }) {
  const [label, tone] = ORDER_STATUS[status] || [status, "gray"];
  return <Badge tone={tone}>{label}</Badge>;
}

/*
 * A table on wide screens, labelled cards on phones (see .data-table in index.css).
 * columns: [{ header, cell(row, index), className }]
 */
export function DataTable({ columns, rows, empty = "Nothing found.", compact = false }) {
  const cell = compact ? "px-2.5 py-3" : "px-4 py-3";
  return (
    <div className={`${panel} overflow-x-auto`}>
      <table className="data-table w-full text-left text-sm">
        <thead className="border-b border-[#F0E2CF] bg-[#FBF5EC] text-[#4A2008]">
          <tr>
            {columns.map((c) => (
              <th key={c.header} scope="col" className={`${cell} font-bold ${c.className || ""}`}>{c.header}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F0E2CF]">
          {rows.map((row, i) => (
            <tr key={row.id || row.date || i}>
              {columns.map((c) => (
                <td key={c.header} data-label={c.header} className={`${cell} align-middle ${c.className || ""}`}>
                  {c.cell(row, i)}
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr className="empty-row">
              <td colSpan={columns.length} className="px-4 py-10 text-center text-text-light">{empty}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export function ErrorNote({ children }) {
  if (!children) return null;
  return <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">{children}</p>;
}
