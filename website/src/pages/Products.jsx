import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Cake } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SectionHeader from "../components/SectionHeader";
import ShopProductCard from "../components/ShopProductCard";
import { loadCatalog } from "../lib/api";
import { input, primaryButton } from "../lib/ui";

const TABS = [
  { slug: "cakes", label: "Cakes", category: "CAKES" },
  { slug: "accessories", label: "Accessories", category: "ACCESSORIES" },
];

export default function Products() {
  const location = useLocation();
  const pathSegment = location.pathname.split("/").filter(Boolean)[1];
  const queryCategory = new URLSearchParams(location.search).get("category");
  const active = TABS.find((t) => t.slug === (pathSegment || queryCategory)) || TABS[0];

  const [result, setResult] = useState({ category: null, products: [], error: "" });
  const [search, setSearch] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let stale = false;
    loadCatalog(active.category)
      .then((products) => {
        if (!stale) setResult({ category: active.category, products, error: "" });
      })
      .catch((err) => {
        if (!stale) setResult({ category: active.category, products: [], error: err.message });
      });
    return () => {
      stale = true;
    };
  }, [active.category, attempt]);

  const retry = useCallback(() => {
    setResult({ category: null, products: [], error: "" });
    setAttempt((n) => n + 1);
  }, []);

  const loading = result.category !== active.category;
  const products = loading
    ? []
    : result.products.filter((p) => p.name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-cream">
      <Navbar />

      <main className="pb-16 pt-28 sm:pb-20 sm:pt-32 lg:pb-24 lg:pt-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Our Products"
            subtitle="Order our cakes and party accessories online."
            ornament={<Cake className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.2} />}
          />

          <div className="mb-6 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
            <nav aria-label="Product category" className="flex rounded-full border border-bakery bg-white p-1">
              {TABS.map((tab) => (
                <Link
                  key={tab.slug}
                  to={`/products/${tab.slug}`}
                  onClick={() => setSearch("")}
                  aria-current={tab.slug === active.slug ? "page" : undefined}
                  className={`rounded-full px-6 py-2.5 text-sm font-bold transition-colors ${
                    tab.slug === active.slug ? "bg-[#6B3012] text-white" : "text-[#6B3012]"
                  }`}
                >
                  {tab.label}
                </Link>
              ))}
            </nav>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${active.label.toLowerCase()}`}
              aria-label="Search products"
              className={`${input} sm:max-w-xs`}
            />
          </div>

          {loading ? (
            <p className="py-20 text-center text-text-light">Loading {active.label.toLowerCase()}...</p>
          ) : result.error ? (
            <div className="py-16 text-center">
              <p role="alert" className="mb-4 text-red-700">{result.error}</p>
              <button type="button" onClick={retry} className={primaryButton}>Try again</button>
            </div>
          ) : products.length === 0 ? (
            <p className="py-20 text-center text-text-light">No products found.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ShopProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
