import { FaWhatsapp } from "react-icons/fa";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Palette,
  ShoppingBag,
  Heart,
  Truck,
  CakeSlice,
  ArrowRight,
  Cake,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Hero from "../components/Hero";
import ShopProductCard from "../components/ShopProductCard";
import FeatureCard from "../components/FeatureCard";
import FaqItem from "../components/FaqItem";
import SectionHeading from "../components/ui/SectionHeading";
import Reveal from "../components/ui/Reveal";
import { USP, FAQS, WHATSAPP_NUMBER } from "../data/content";
import { useToast } from "../components/ui/Toast";
import { loadCatalog } from "../lib/api";

/* Cakes featured on this page, by product slug */
const BEST_SELLERS = ["chocolate-dream-cake", "engagement-cake", "anniversary-cake"];
const SHOWCASE = [
  "strawberry-cake",
  "white-forest-cake",
  "mango-mousse-cake",
  "red-velvet-cake",
  "blueberry-cake",
];
const BADGED = "mango-mousse-cake";

/* The preferred cakes, topped up with others if one was hidden or renamed */
function pickCakes(cakes, slugs) {
  const chosen = slugs.map((slug) => cakes.find((c) => c.slug === slug)).filter(Boolean);
  const others = cakes.filter((c) => !BEST_SELLERS.includes(c.slug) && !SHOWCASE.includes(c.slug));
  return [...chosen, ...others].slice(0, slugs.length);
}

/* Live cakes from the database, so prices and photos match the shop */
function useCakes() {
  const [state, setState] = useState({ cakes: null, error: "" });

  useEffect(() => {
    let stale = false;
    loadCatalog("CAKES")
      .then((cakes) => !stale && setState({ cakes, error: "" }))
      .catch((err) => !stale && setState({ cakes: [], error: err.message }));
    return () => {
      stale = true;
    };
  }, []);

  return state;
}

function ProductsStatus({ cakes, error }) {
  if (cakes && !error) return null;
  return (
    <p className="py-10 text-center text-sm text-text-light" role={error ? "alert" : "status"}>
      {error ? "Products could not be loaded. Please try again in a moment." : "Loading cakes..."}
    </p>
  );
}

/* One distinct icon per USP — order matches the USP array */
const USP_ICONS = [Palette, ShoppingBag, Heart, Truck, CakeSlice];

const USP_COPY = {
  "Expert in Customized Cake Designs":
    "Specialized in creating unique and customized cake designs according to customer preferences.",
  "Wide Range of Cake Accessories":
    "A variety of cake accessories available to make celebrations more special.",
  "Wedding & Marriage Orders":
    "Accepting cake orders for weddings, marriages and other special celebrations.",
  "Home Delivery Across Gwalior":
    "Convenient home delivery services available within Gwalior.",
};

export default function Home() {
  const catalog = useCakes();

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-hidden bg-[#FFF8F0]">
      <Navbar />

      <main className="flex-1">
        <Hero />
        <BestSellerSection {...catalog} />
        <ProductsSection {...catalog} />
        <USPSection />
        <FAQSection />
      </main>

      <Footer />
    </div>
  );
}

/* ------------------------------------------------ 3. OUR BEST SELLER ------ */

function BestSellerSection({ cakes, error }) {
  const products = pickCakes(cakes || [], BEST_SELLERS);

  return (
    <section className="grain relative overflow-hidden bg-white py-16 sm:py-20 lg:py-24">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Our Best Seller"
          subtitle="Chocolate Cake is one of the bakery's most popular and best-selling products, perfect for birthdays, anniversaries and special celebrations."
          ornament={<Cake className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.2} />}
        />

        <ProductsStatus cakes={cakes} error={error} />

        {/* Mobile: swipe-snap carousel */}
        <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:hidden">
          {products.map((product) => (
            <div key={product.id} className="w-[82%] shrink-0 snap-center">
              <ShopProductCard product={product} />
            </div>
          ))}
        </div>

        {/* sm and up: grid */}
        <div className="hidden sm:grid sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-8">
          {products.map((product, i) => (
            <Reveal key={product.id} delay={Math.min(i * 0.1, 0.4)} className="h-full">
              <ShopProductCard product={product} />
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.15} className="mt-10 text-center sm:mt-14">
          <Link
            to="/products"
            className="group shine inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#6B3012,#3E1A08)] px-7 py-3.5 text-sm font-bold text-[#FFF8F0] shadow-[0_10px_24px_-8px_rgba(62,26,8,0.5)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-10px_rgba(62,26,8,0.6)] sm:px-10 sm:text-base"
          >
            View All Products
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2.5} />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

/* Soft SVG wave used between alternating section backgrounds */
function WaveDivider({ position = "top", fill = "#FFF8F0" }) {
  const isTop = position === "top";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 z-0 h-8 sm:h-12 ${isTop ? "top-0" : "bottom-0 rotate-180"}`}
    >
      <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="h-full w-full">
        <path
          d="M0 32C180 8 360 52 540 40C720 28 900 4 1080 20C1260 36 1380 44 1440 30V60H0V32Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}

/* ---------------------------------------------------- 4. OUR PRODUCTS ----- */

function ProductsSection({ cakes, error }) {
  const trackRef = useRef(null);
  const products = pickCakes(cakes || [], SHOWCASE);

  const scrollByCard = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    const amount = Math.min(track.clientWidth * 0.8, 360);
    track.scrollBy({ left: direction * amount, behavior: "smooth" });
  };

  return (
    <section className="grain relative overflow-hidden bg-[linear-gradient(180deg,#FFFDF8_0%,#FBF0DD_48%,#FFF8F0_100%)] py-16 sm:py-20 lg:py-24">
      {/* Soft wavy top + bottom edges */}
      <WaveDivider position="top" fill="#FFFDF8" />
      <WaveDivider position="bottom" fill="#FFF8F0" />

      {/* Decorative bakery-themed glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-24 h-64 w-64 rounded-full bg-[#D4A055]/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-20 h-72 w-72 rounded-full bg-[#6B3012]/10 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title={
            <>
              Our{" "}
              <span className="bg-gradient-to-r from-[#B8863B] to-[#D4A055] bg-clip-text text-transparent">
                Products
              </span>
            </>
          }
          subtitle="Freshly Baked • Beautifully Crafted • Made with Love"
          ornament={<Cake className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.2} />}
        />

        <div className="relative">
          {/* Previous arrow */}
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label="Previous products"
            className="absolute -left-2 top-[43%] z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#DFC59F] bg-[#FFFDF8]/95 text-[#6B3012] shadow-[0_10px_24px_-12px_rgba(62,26,8,0.55)] backdrop-blur transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-x-1 hover:bg-[#6B3012] hover:text-white sm:h-12 sm:w-12 lg:-left-5 xl:hidden"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={2.5} />
          </button>

          {/* Right arrow */}
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label="Next products"
            className="absolute -right-2 top-[43%] z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#DFC59F] bg-[#FFFDF8]/95 text-[#6B3012] shadow-[0_10px_24px_-12px_rgba(62,26,8,0.55)] backdrop-blur transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:translate-x-1 hover:bg-[#6B3012] hover:text-white sm:h-12 sm:w-12 lg:-right-5 xl:hidden"
          >
            <ChevronRight className="h-5 w-5" strokeWidth={2.5} />
          </button>

          <ProductsStatus cakes={cakes} error={error} />

          {/* Five product cards: swipe on small screens, one row on wide screens */}
          <div
            ref={trackRef}
            className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-3 xl:gap-5 xl:overflow-visible"
          >
            {products.map((product) => (
              <div
                key={product.id}
                className="w-[80%] shrink-0 snap-center sm:w-[46%] lg:w-[31%] xl:w-[calc((100%-5rem)/5)]"
              >
                <ShopProductCard
                  product={product}
                  badge={product.slug === BADGED ? "Best Seller" : undefined}
                />
              </div>
            ))}
          </div>
        </div>

        <Reveal delay={0.15} className="mt-10 text-center sm:mt-14">
          <Link
            to="/products"
            className="group shine inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#6B3012,#3E1A08)] px-7 py-3.5 text-sm font-bold text-[#FFF8F0] shadow-[0_10px_24px_-8px_rgba(62,26,8,0.5)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-10px_rgba(62,26,8,0.6)] sm:px-10 sm:text-base"
          >
            View All Products
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              strokeWidth={2.5}
            />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

/* --------------------------------------- 5. WHY CHOOSE LAMA BAKERY? ------- */

function USPSection() {
  return (
    <section className="grain relative overflow-hidden bg-white py-16 sm:py-20 lg:py-24">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Why Choose Lama Bakery?"
          ornament={<Cake className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.2} />}
        />

        {/* Mobile / tablet: swipeable snap row */}
        <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2 lg:hidden">
          {USP.map((point, i) => (
            <div key={point} className="w-[76%] shrink-0 snap-center sm:w-[46%]">
              <FeatureCard
                icon={USP_ICONS[i] || Cake}
                title={point}
                description={
                  USP_COPY[point] ||
                  "Chocolate cake is one of our most popular and best-selling products."
                }
                index={i}
                className="h-full"
              />
            </div>
          ))}
        </div>

        {/* Desktop: 5-up grid */}
        <div className="hidden lg:grid lg:grid-cols-3 lg:gap-5 xl:grid-cols-5">
          {USP.map((point, i) => (
            <FeatureCard
              key={point}
              icon={USP_ICONS[i] || Cake}
              title={point}
              description={
                USP_COPY[point] ||
                "Chocolate cake is one of our most popular and best-selling products."
              }
              index={i}
              className="h-full"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------ 6. FAQ ------------ */

function FAQSection() {
  const [openIndex, setOpenIndex] = useState(0);
  const showToast = useToast();
  const reduce = useReducedMotion();
  const whatsapp = `https://wa.me/${WHATSAPP_NUMBER}?text=Hi%20Lama%20Bakery%2C%20I%20have%20a%20question%20about%20your%20products.`;

  return (
    <section className="grain relative overflow-hidden bg-[#FFF8F0] py-16 sm:py-20 lg:py-24">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Frequently Asked Questions"
          subtitle="Find answers to common questions about Lama Bakery, Gwalior."
          ornament={<Cake className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.2} />}
        />

        <div className="mx-auto max-w-3xl space-y-3">
          {FAQS.map((faq, i) => (
            <Reveal key={faq.q} delay={Math.min(i * 0.06, 0.3)} y={20}>
              <FaqItem
                index={i}
                question={faq.q}
                answer={faq.a}
                isOpen={openIndex === i}
                onToggle={() => setOpenIndex(openIndex === i ? -1 : i)}
              />
            </Reveal>
          ))}
        </div>

        {/* WhatsApp CTA card */}
        <Reveal delay={0.1} y={24} className="mx-auto mt-10 max-w-3xl">
          <div className="grain relative overflow-hidden rounded-[28px] bg-[linear-gradient(135deg,#6B3012,#3E1A08)] p-7 text-center shadow-[0_24px_60px_rgba(62,26,8,0.22)] sm:p-10">
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#D4A055]/20 blur-2xl"
              animate={reduce ? undefined : { scale: [1, 1.15, 1] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            />
            <h3 className="relative text-xl font-bold text-white font-heading sm:text-2xl">
              Still have questions?
            </h3>
            <p className="relative mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#FBEEDD]/80">
              Chat with our team on WhatsApp — we usually reply within minutes during opening hours.
            </p>

            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => showToast("Opening WhatsApp…")}
              className="group relative mt-6 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#25D366] px-7 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_-8px_rgba(37,211,102,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1fbe5a] sm:text-base"
            >
              <FaWhatsapp className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />
              Chat on WhatsApp
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}