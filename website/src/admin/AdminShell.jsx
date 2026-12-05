import { useEffect, useState } from "react";
import { Link, Navigate, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Bell, Cake, ChevronDown, ChevronRight, House, LogOut, Menu, Search, Settings,
  ShoppingCart, Tag, UserRound, Users,
} from "lucide-react";

const SECTIONS = [
  { to: "/admin/dashboard", label: "Dashboard", icon: House },
  { to: "/admin/products", label: "Products", icon: Cake },
  { to: "/admin/orders", label: "Orders", icon: ShoppingCart, arrow: true, badge: true },
  { to: "/admin/customers", label: "Customers", icon: Users },
  { to: "/admin/coupons", label: "Coupons", icon: Tag },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

const countText = (n) => (n > 99 ? "99+" : n);

/* Protects an admin page and draws the admin frame around it */
export default function AdminShell({ title, admin, actions, children }) {
  if (!admin.session) return <Navigate to="/admin/login" replace />;
  return (
    <Frame title={title} admin={admin} actions={actions}>
      {children}
    </Frame>
  );
}

function Frame({ title, admin, actions, children }) {
  const { request, logout } = admin;
  const location = useLocation();
  const navigate = useNavigate();
  const [drawer, setDrawer] = useState(false); // phones
  const [hidden, setHidden] = useState(false); // wide screens
  const [pending, setPending] = useState(0);
  const [query, setQuery] = useState("");

  /* Orders waiting for confirmation: sidebar badge and bell */
  useEffect(() => {
    let stale = false;
    const check = () =>
      request("/admin/orders?status=PENDING&limit=1")
        .then((json) => !stale && setPending(json.pagination.total))
        .catch(() => undefined);
    check();
    const timer = window.setInterval(check, 60000);
    return () => {
      stale = true;
      window.clearInterval(timer);
    };
  }, [request, location.key]);

  useEffect(() => {
    setDrawer(false);
  }, [location.pathname]);

  const toggleMenu = () => {
    if (window.matchMedia("(min-width: 1024px)").matches) setHidden((v) => !v);
    else setDrawer(true);
  };

  const search = (event) => {
    event.preventDefault();
    const text = query.trim();
    if (!text) return;
    // order numbers, phones and emails belong to orders; anything else is a product name
    const isOrder = /^lb/i.test(text) || text.includes("@") || /^\d{4,}$/.test(text);
    const term = encodeURIComponent(text);
    navigate(isOrder ? `/admin/orders?search=${term}` : `/admin/products?category=ALL&search=${term}`);
    setQuery("");
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#3E1A08]">
      {drawer && <button type="button" aria-label="Close menu" onClick={() => setDrawer(false)} className="fixed inset-0 z-40 bg-black/50 lg:hidden" />}

      {/* invisible while closed, so keyboard focus cannot land in it */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col overflow-y-auto bg-[linear-gradient(180deg,#4A2008,#341503)] text-white transition-[transform,visibility] duration-300 ${
          drawer ? "visible translate-x-0" : "invisible -translate-x-full"
        } ${hidden ? "lg:invisible lg:-translate-x-full" : "lg:visible lg:translate-x-0"}`}
      >
        <Link to="/admin/dashboard" className="flex flex-col items-center gap-2 px-4 pb-4 pt-6">
          <img src="/assets/logo.png" alt="" className="h-20 w-20 rounded-full object-contain" />
          <span className="font-heading text-2xl font-bold italic text-[#FFF3E0]">Lama Bakery</span>
          <span className="h-0.5 w-20 rounded-full bg-[#D8901C]" />
        </Link>

        <nav aria-label="Admin" className="space-y-1 px-3">
          {SECTIONS.map(({ to, label, icon: Icon, arrow, badge }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors ${
                  isActive ? "bg-[#D8901C] text-white shadow-lg" : "text-[#F6E7D6] hover:bg-white/10"
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="flex-1">{label}</span>
              {badge && pending > 0 && (
                <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#D62828] px-1.5 text-xs font-bold text-white" title={`${pending} pending orders`}>
                  {countText(pending)}
                </span>
              )}
              {arrow && <ChevronRight className="h-4 w-4 opacity-70" aria-hidden="true" />}
            </NavLink>
          ))}
          <button type="button" onClick={logout} className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-[#F6E7D6] hover:bg-white/10">
            <LogOut className="h-5 w-5" aria-hidden="true" />
            Logout
          </button>
        </nav>

        <div aria-hidden="true" className="mt-auto hidden h-44 shrink-0 [@media(min-height:760px)]:block">
          <img src="/assets/product-4.jpg" alt="" className="h-full w-full object-cover opacity-90 [mask-image:linear-gradient(to_bottom,transparent,black_45%)]" />
        </div>
      </aside>

      <div className={`pt-[69px] transition-[padding] duration-300 ${hidden ? "" : "lg:pl-60"}`}>
        {/* fixed rather than sticky: the site-wide overflow-x rule stops sticky from working */}
        <header className={`fixed left-0 right-0 top-0 z-30 flex h-[69px] items-center gap-2 border-b border-[#F0E2CF] bg-[#FFFCF8]/95 px-3 backdrop-blur transition-[left] duration-300 sm:gap-3 sm:px-6 ${hidden ? "" : "lg:left-60"}`}>
          <button type="button" onClick={toggleMenu} aria-label="Menu" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl hover:bg-[#FBF0DD]">
            <Menu className="h-6 w-6" />
          </button>

          <form role="search" onSubmit={search} className="relative min-w-0 max-w-lg flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-light" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search orders, products..."
              aria-label="Search orders and products"
              className="w-full rounded-xl border border-[#F0E2CF] bg-[#F7F0E8] py-2.5 pl-10 pr-3 text-base outline-none focus:border-[#D8901C] sm:text-sm"
            />
          </form>

          <span className="hidden flex-1 sm:block" />

          <Link to="/admin/orders?status=PENDING" aria-label={`${pending} pending orders`} title="Pending orders" className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl hover:bg-[#FBF0DD]">
            <Bell className="h-5 w-5" />
            {pending > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D62828] px-1 text-[10px] font-bold text-white">
                {countText(pending)}
              </span>
            )}
          </Link>

          <details key={location.pathname} className="relative shrink-0 border-l border-[#F0E2CF] pl-2 sm:pl-3">
            <summary aria-label="Admin account" className="flex min-h-[44px] cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D8901C] text-white">
                <UserRound className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="hidden text-sm font-semibold sm:inline">Admin</span>
              <ChevronDown className="hidden h-4 w-4 sm:block" aria-hidden="true" />
            </summary>
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#F0E2CF] bg-white p-2 text-sm shadow-xl">
              <p className="px-3 py-2 text-xs text-text-light [overflow-wrap:anywhere]">{admin.session.user.email}</p>
              <Link to="/admin/settings" className="block rounded-lg px-3 py-2 font-semibold hover:bg-[#FBF0DD]">Settings</Link>
              <Link to="/" className="block rounded-lg px-3 py-2 font-semibold hover:bg-[#FBF0DD]">View website</Link>
              <button type="button" onClick={logout} className="block w-full rounded-lg px-3 py-2 text-left font-semibold text-red-700 hover:bg-red-50">Log out</button>
            </div>
          </details>
        </header>

        <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6">
          {(title || actions) && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              {title && <h1 className="font-heading text-2xl font-bold sm:text-3xl">{title}</h1>}
              {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
