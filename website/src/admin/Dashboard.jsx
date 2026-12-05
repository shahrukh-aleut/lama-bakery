import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, ArrowUp, Cake, CalendarDays, ChartColumn, IndianRupee, ShoppingBag, ShoppingCart, Star, Users } from "lucide-react";
import AdminShell from "./AdminShell";
import { useAdmin } from "./useAdmin";
import { useAdminData, useListParams } from "./hooks";
import { AreaChart, Donut, Sparkline } from "./charts";
import { axisDate } from "./chartMath";
import { DataTable, ErrorNote, RefreshButton, StatusBadge, panel } from "./widgets";
import { imageUrl, FALLBACK_IMAGE } from "../lib/api";
import { rupees } from "../lib/format";

const RANGES = [
  [7, "7D", "Last 7 Days"],
  [30, "30D", "Last 30 Days"],
  [90, "90D", "Last 90 Days"],
  [365, "1Y", "Last 1 Year"],
];

/* Colour belongs to the category, whatever its rank */
const CATEGORY = {
  CAKES: { label: "Cakes", color: "#D8901C" },
  ACCESSORIES: { label: "Cake Accessories", short: "Accessories", color: "#8A3F12" },
};

export default function Dashboard() {
  const admin = useAdmin();
  const { get, update } = useListParams();
  const days = RANGES.some(([d]) => String(d) === get("days")) ? Number(get("days")) : 30;
  const { data, error, loading, updatedAt, reload } = useAdminData(admin, `/admin/dashboard/summary?days=${days}`);
  // while another range loads, the previous one stays visible (dimmed) under its own label
  const period = RANGES.find(([d]) => d === (data?.range.days || days))[2].replace("Last ", "");
  const setDays = (value) => update({ days: value === 30 ? "" : value });

  return (
    <AdminShell admin={admin}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold sm:text-3xl">Welcome Back, Admin!</h1>
          <p className="text-sm text-text-light">Here&apos;s what&apos;s happening with your bakery today.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative">
            <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" aria-hidden="true" />
            <select value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label="Date range" className="min-h-[40px] rounded-xl border border-[#EAD5BC] bg-white pl-9 pr-3 text-sm font-semibold">
              {RANGES.map(([value, , label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <RefreshButton onClick={reload} loading={loading} updatedAt={updatedAt} />
        </div>
      </div>

      <ErrorNote>{error}</ErrorNote>

      {!data ? (
        !error && <p className="py-20 text-center text-text-light">Loading dashboard...</p>
      ) : (
        <div className={data.range.days === days ? "" : "opacity-60"}>
          <Content data={data} days={days} setDays={setDays} period={period} />
        </div>
      )}
    </AdminShell>
  );
}

function Content({ data, days, setDays, period }) {
  const { totals, previous, series } = data;
  const formatDate = axisDate(data.range.unit === "month");
  const slices = data.categories.filter((c) => c.amount > 0).map((c) => ({ ...(CATEGORY[c.category] || { label: c.category, color: "#B8863B" }), value: c.amount }));
  const noSales = series.every((r) => r.revenue === 0);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat to="/admin/orders" icon={Cake} label="Total Orders" value={totals.orders.toLocaleString("en-IN")} trend={series.map((r) => r.orders)}
          change={<Change now={totals.orders} before={previous.orders} period={period} />} />
        <Stat to="/admin/customers" icon={Users} label="Total Customers" value={totals.customers.toLocaleString("en-IN")} trend={series.map((r) => r.customers)}
          change={<Change now={totals.newCustomers} before={previous.newCustomers} period={period} noun="new" />} />
        <Stat to="/admin/orders" icon={IndianRupee} label="Total Revenue" value={rupees(totals.revenue)} trend={series.map((r) => r.revenue)}
          change={<Change now={totals.revenue} before={previous.revenue} period={period} />} />
        <Stat to="/admin/orders?status=PENDING" icon={ShoppingBag} label="Pending Orders" value={totals.pending.toLocaleString("en-IN")} trend={series.map((r) => r.pending)} color="#D62828"
          change={<span className="text-xs text-text-light">{totals.pending ? "Waiting for confirmation" : "All caught up"}</span>} />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <section className={`${panel} p-5 xl:col-span-2`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold"><ChartColumn className="h-5 w-5 text-[#D8901C]" aria-hidden="true" /> Sales Overview</h2>
              <p className="text-xs text-text-light">Revenue from paid orders</p>
            </div>
            <div className="flex gap-2" role="group" aria-label="Chart range">
              {RANGES.map(([value, short]) => (
                <button key={value} type="button" aria-pressed={days === value} onClick={() => setDays(value)}
                  className={`min-h-[36px] min-w-[48px] rounded-full border px-3 text-xs font-bold ${days === value ? "border-[#D8901C] bg-[#D8901C] text-white" : "border-[#F0E2CF] bg-white"}`}>
                  {short}
                </button>
              ))}
            </div>
          </div>
          <AreaChart title={`Revenue, last ${period}`} formatDate={formatDate} data={series.map((r) => ({ date: r.date, value: r.revenue }))} />
          {noSales && <p className="mt-2 text-center text-xs text-text-light">No paid orders in this period yet. Cash orders count once delivered.</p>}
        </section>

        <section className={`${panel} p-5`}>
          <h2 className="mb-1 flex items-center gap-2 text-lg font-bold"><Cake className="h-5 w-5 text-[#D8901C]" aria-hidden="true" /> Top Categories</h2>
          <p className="mb-5 text-xs text-text-light">By order value, cancelled orders excluded</p>
          {slices.length ? <Donut slices={slices} /> : <Empty>No orders in this period yet.</Empty>}
        </section>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-5">
        <section className="min-w-0 xl:col-span-3">
          <Heading icon={ShoppingCart} title="Recent Orders" to="/admin/orders" />
          <DataTable
            compact
            rows={data.recentOrders}
            empty="No orders yet."
            columns={[
              { header: "#", cell: (_, i) => i + 1 },
              { header: "Order #", cell: (o) => <Link to={`/admin/orders?search=${o.orderNumber}`} className="inline-block whitespace-nowrap py-1.5 text-xs font-semibold text-[#8A3F12]">{o.orderNumber}</Link> },
              { header: "Customer", cell: (o) => o.customerName || "-" },
              { header: "Amount", cell: (o) => <span className="whitespace-nowrap">{rupees(o.totalAmount)}</span> },
              { header: "Status", cell: (o) => <StatusBadge status={o.orderStatus} /> },
              { header: "Date", cell: (o) => <span className="whitespace-nowrap text-xs">{new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span> },
            ]}
          />
        </section>

        <section className="min-w-0 xl:col-span-2">
          <Heading icon={Star} title="Top Products" to="/admin/products" />
          <div className={`${panel} p-4`}>
            {data.topProducts.length ? (
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 xl:grid-cols-2 2xl:grid-cols-4">
                {data.topProducts.map((p) => (
                  <li key={p.slug || p.name}>
                    <Link to={`/admin/products?category=ALL&search=${encodeURIComponent(p.name)}`} className="block text-center">
                      <img src={imageUrl(p.imageUrl)} alt="" loading="lazy" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_IMAGE; }} className="aspect-square w-full rounded-xl border border-[#F0E2CF] object-cover" />
                      <span className="mt-2 block text-sm font-bold">{p.name}</span>
                      <span className="block text-xs text-text-light">{p.orders} {p.orders === 1 ? "Order" : "Orders"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>No products ordered in this period yet.</Empty>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function Stat({ to, icon: Icon, label, value, change, trend, color }) {
  return (
    <Link to={to} className={`${panel} flex items-center gap-4 p-4 transition-shadow hover:shadow-lg`}>
      <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#F8DFA9] text-[#6B3012]">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{label}</span>
        <span className="block text-2xl font-bold [overflow-wrap:anywhere]">{value}</span>
        <span className="block">{change}</span>
        <Sparkline values={trend} color={color} />
      </span>
    </Link>
  );
}

/* Compared with the period just before; never shows a made-up percentage */
function Change({ now, before, period, noun = "" }) {
  const label = noun ? ` ${noun}` : "";
  if (!before) {
    return <span className="text-xs text-text-light">{now ? `${now.toLocaleString("en-IN")}${label} in ${period.toLowerCase()}` : `No${label} activity yet`}</span>;
  }
  const percent = Math.round(((now - before) / before) * 100);
  const up = percent >= 0;
  const Arrow = up ? ArrowUp : ArrowDown;
  return (
    <span className="text-xs">
      <span className={`inline-flex items-center gap-0.5 font-bold ${up ? "text-green-700" : "text-red-700"}`}>
        <Arrow className="h-3.5 w-3.5" aria-label={up ? "up" : "down"} />
        {Math.abs(percent)}%
      </span>
      <span className="text-text-light" title={`Compared with the previous ${period.toLowerCase()}`}>{noun ? " new signups" : " vs last period"}</span>
    </span>
  );
}

function Heading({ icon: Icon, title, to }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 text-lg font-bold"><Icon className="h-5 w-5 text-[#D8901C]" aria-hidden="true" /> {title}</h2>
      <Link to={to} className="flex items-center gap-1 py-1 text-sm font-semibold text-[#8A3F12]">View All <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
    </div>
  );
}

function Empty({ children }) {
  return <p className="py-12 text-center text-sm text-text-light">{children}</p>;
}
