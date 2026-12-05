import { motion } from "framer-motion";
import { Star, Check } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import MarqueeRow from "../components/MarqueeRow";
import SectionHeader from "../components/SectionHeader";
import { BUSINESS, USP, WHY_CHOOSE } from "../data/content";

const bakeryImg = (n) => {
  const map = {
    "2.jpeg": "/assets/chocolate cake.webp",
    "11.jpeg": "/assets/chocolate-dream-cake.webp",
    "12.jpeg": "/assets/chocolate-dream-cake.webp",
  };
  return map[n] || "/assets/chocolate-dream-cake.webp";
};

function uspDescription(point) {
  return point === "Expert in Customized Cake Designs"
    ? "Specialized in creating unique and customized cake designs according to customer preferences."
    : point === "Wide Range of Cake Accessories"
      ? "A variety of cake accessories available to make celebrations more special."
      : point === "Wedding & Marriage Orders"
        ? "Accepting cake orders for weddings, marriages and other special celebrations."
        : point === "Home Delivery Across Gwalior"
          ? "Convenient home delivery services available within Gwalior."
          : "Chocolate cake is one of our most popular and best-selling products.";
}

export default function About() {
  return (
    <div className="w-full overflow-x-hidden bg-cream">
      <Navbar />

      <main>
        <section className="relative overflow-hidden bg-cream pb-14 pt-28 sm:pb-20 sm:pt-32 lg:pb-24 lg:pt-36">
          <div className="absolute inset-0 z-0">
            <img
              src={bakeryImg("11.jpeg")}
              alt=""
              aria-hidden="true"
              className="hidden h-full w-full object-cover opacity-35 sm:block"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-cream/70" />
          </div>
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div>
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-6 sm:mb-8"
                >
                  <span className="inline-flex items-center gap-2 rounded-full bg-caramel px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg shadow-caramel/25 sm:px-5 sm:py-2 sm:text-sm font-nav">
                    About Us
                  </span>
                </motion.div>
                <motion.h1
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-6 text-3xl font-bold leading-tight tracking-tight text-cocoa sm:mb-8 sm:text-4xl md:text-5xl font-heading"
                >
                  Welcome to Lama Bakery, Gwalior
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-8 max-w-lg text-base leading-relaxed text-cocoa sm:mb-10 sm:text-lg sm:text-text-light"
                >
                  {BUSINESS.about}
                </motion.p>
                <div className="space-y-5">
                  <InfoRow label="Owner" value={BUSINESS.owner} icon={<span className="text-caramel font-bold">👤</span>} />
                  <InfoRow label="Category" value={BUSINESS.category} icon={<span className="text-caramel font-bold">🍰</span>} />
                  <InfoRow label="Location" value={BUSINESS.address} icon={<span className="text-caramel font-bold">📍</span>} />
                </div>
              </div>
              <div className="relative">
                <div className="absolute -inset-4 rounded-3xl bg-caramel/20 blur-[120px]"></div>
                <img
                  src={bakeryImg("12.jpeg")}
                  alt="Lama Bakery"
                  className="relative z-10 h-[260px] w-full rounded-2xl border border-text-dark/20 object-cover shadow-2xl sm:h-[380px] sm:rounded-3xl lg:h-[500px]"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeader title="Our Story" subtitle={BUSINESS.description} />
            <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div className="space-y-6 sm:space-y-8">
                <SpecialityCard
                  title="Our Speciality"
                  text="Our speciality is creating customized cakes according to customer requirements, with attractive designs and a wide selection of cake accessories."
                />
                <SpecialityCard
                  title="Best Seller: Chocolate Cake"
                  text="Chocolate Cake is one of the bakery's best-selling products and a customer favourite, perfect for birthdays, anniversaries and special celebrations."
                />
              </div>
              <div className="relative">
                <div className="absolute -inset-4 rounded-3xl bg-caramel/20 blur-[120px]"></div>
                <img
                  src={bakeryImg("2.jpeg")}
                  alt="Chocolate Cake"
                  className="relative z-10 h-[260px] w-full rounded-2xl border border-bakery object-cover shadow-xl sm:h-[360px] sm:rounded-3xl lg:h-[450px]"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="overflow-x-hidden bg-cream py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeader title="Our Unique Selling Points" />

            {/* Mobile / tablet: auto-scrolling marquee (swipe to scroll manually) */}
            <div className="lg:hidden">
              <MarqueeRow speed={34}>
                {USP.map((point, i) => (
                  <div
                    key={i}
                    className="w-[250px] shrink-0 rounded-2xl border border-bakery bg-white p-5 shadow-sm sm:w-[280px]"
                  >
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-caramel/10 text-caramel">
                      <Star className="h-5 w-5" />
                    </div>
                    <h4 className="mb-2 text-base font-bold text-cocoa font-heading">
                      {point}
                    </h4>
                    <p className="text-xs leading-relaxed text-text-light">
                      {uspDescription(point)}
                    </p>
                  </div>
                ))}
              </MarqueeRow>
            </div>

            {/* Desktop: clean cards, icon + single-line label, no numbers */}
            <ul className="mx-auto hidden max-w-6xl grid-cols-2 gap-4 lg:grid xl:grid-cols-3 xl:gap-5">
              {USP.map((point, i) => (
                <li
                  key={i}
                  className="flex items-center gap-3 rounded-2xl border border-[#EAD5BC] bg-white px-4 py-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#D9B58E] hover:bg-[#FFF9F1] hover:shadow-lg xl:px-5"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F7EBDD] text-[#C89552]">
                    <Star className="h-4 w-4 xl:h-5 xl:w-5" strokeWidth={2.2} />
                  </span>
                  <h4 className="overflow-hidden text-ellipsis whitespace-nowrap text-sm font-bold text-cocoa font-heading xl:text-base">
                    {point}
                  </h4>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="overflow-x-hidden bg-white py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeader title="Why Choose Us?" />

            {/* Mobile / tablet: auto-scrolling marquee (swipe to scroll manually) */}
            <div className="lg:hidden">
              <MarqueeRow speed={32}>
                {WHY_CHOOSE.map((reason, i) => (
                  <div
                    key={i}
                    className="flex w-[220px] shrink-0 items-center gap-3 rounded-2xl border border-bakery bg-beige/40 p-4 sm:w-[250px] sm:p-5"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-caramel text-cocoa">
                      <Check className="h-4 w-4" strokeWidth={3} />
                    </span>
                    <p className="text-xs font-medium leading-relaxed text-text-dark sm:text-sm">
                      {reason}
                    </p>
                  </div>
                ))}
              </MarqueeRow>
            </div>

            {/* Desktop: balanced two-column single-line list, no numbers */}
            <ul className="mx-auto hidden max-w-5xl grid-cols-2 gap-x-10 lg:grid">
              {WHY_CHOOSE.map((reason, i) => (
                <li key={i} className="flex items-center gap-3 border-b border-bakery py-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-caramel text-cocoa">
                    <Check className="h-4 w-4" strokeWidth={3} />
                  </span>
                  <p className="min-w-0 text-sm font-medium leading-snug text-text-dark xl:text-base">
                    {reason}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

function InfoRow({ label, value, icon }) {
  return (
    <div className="flex items-start gap-4">
      <span className="text-caramel font-bold text-sm flex-shrink-0 mt-0.5">{icon}</span>
      <div>
        <p className="text-text-light text-sm font-medium">{label}</p>
        <p className="text-cocoa leading-relaxed">{value}</p>
      </div>
    </div>
  );
}

function SpecialityCard({ title, text }) {
  return (
    <div className="rounded-2xl border border-bakery bg-beige p-5 sm:rounded-3xl sm:p-8">
      <h3 className="mb-2 text-base font-bold text-cocoa sm:mb-4 sm:text-lg font-heading">
        {title}
      </h3>
      <p className="text-sm leading-relaxed text-text-light">{text}</p>
    </div>
  );
}
