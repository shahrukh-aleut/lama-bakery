import { FaWhatsapp } from "react-icons/fa";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { Phone, Clock, MapPin, CakeSlice, Truck, Palette } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { BUSINESS, WHATSAPP_NUMBER } from "../data/content";
import { useToast } from "./ui/Toast";

const HERO_IMAGE = "/assets/chocolate-dream-cake.webp";
const PHONE = BUSINESS.phone1.replace(/\s/g, "");
const ORDER_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=Hi%20Lama%20Bakery%2C%20I%20want%20to%20place%20an%20order`;

/* Facts already present on the site — no invented claims */
const TRUST = [
  { icon: MapPin, label: "Patankar Bazar, Gwalior" },
  { icon: Truck, label: "Home Delivery" },
  { icon: Palette, label: "Custom Cake Designs" },
];

const DECOR = [
  { top: "18%", left: "8%", size: 10, delay: 0, duration: 11 },
  { top: "28%", left: "86%", size: 14, delay: 1.2, duration: 13 },
  { top: "62%", left: "14%", size: 8, delay: 2.1, duration: 10 },
  { top: "72%", left: "78%", size: 12, delay: 0.7, duration: 14 },
  { top: "44%", left: "48%", size: 7, delay: 1.7, duration: 12 },
];

const lineVariant = {
  hidden: { opacity: 0, y: 40, filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)" },
};

export default function Hero() {
  const sectionRef = useRef(null);
  const reduce = useReducedMotion();
  const showToast = useToast();

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-[#FFF8F0] pb-24 pt-[104px] sm:pb-28 sm:pt-[124px] lg:pb-32 lg:pt-[140px]"
    >
      {/* Background: Ken Burns + parallax + layered gradient for readability */}
      <div className="absolute inset-0 z-0" style={reduce ? undefined : { y: bgY }}>
        <img
          src={HERO_IMAGE}
          fetchPriority="high"
          alt=""
          aria-hidden="true"
          className={`h-full w-full scale-105 object-cover object-center ${reduce ? "" : "anim-kenburns"}`}
        />
        <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(62,26,8,0.78)_0%,rgba(62,26,8,0.62)_45%,rgba(62,26,8,0.38)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(212,160,85,0.18),transparent_55%)]" />
      </div>

      {/* Floating decorative sprinkles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] hidden md:block">
        {DECOR.map((dot, i) => (
          <motion.span
            key={i}
            className="absolute rounded-full bg-[#E8C48A]/70"
            style={{ top: dot.top, left: dot.left, width: dot.size, height: dot.size }}
            animate={reduce ? undefined : { y: [0, -22, 0], opacity: [0.35, 0.85, 0.35] }}
            transition={{
              duration: dot.duration,
              delay: dot.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-8">
        <motion.div
          initial="hidden"
          animate="show"
          transition={{ staggerChildren: 0.12, delayChildren: 0.15 }}
          className="text-center"
        >
          {/* Badge with shimmer sweep + pulsing dot */}
          <motion.div variants={lineVariant} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
            <span className="shine group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[linear-gradient(135deg,#E8C48A,#D4A055_55%,#B8863B)] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white shadow-[0_10px_24px_-8px_rgba(184,134,59,0.7)] sm:px-5 sm:text-xs">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
              </span>
              Home Delivery Across Gwalior
            </span>
          </motion.div>

          {/* H1 */}
          <motion.h1
            variants={lineVariant}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-7 max-w-4xl font-serif font-extrabold leading-[1.08] tracking-[-0.02em] text-white text-[clamp(2.4rem,6vw,4.5rem)]"
          >
            Make Every Celebration
            <br />

            {/* "Sweeter!" — animated gold gradient + hand-drawn underline */}
            <span className="relative inline-block">
              <span className="text-gold-gradient">Sweeter!</span>
              <svg
                className="absolute -bottom-2 left-0 h-3 w-full sm:-bottom-3"
                viewBox="0 0 220 14"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <motion.path
                  d="M3 9.5C46 3.5 92 2.5 138 5.5C167 7.4 192 9 217 6"
                  stroke="#E8C48A"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  initial={reduce ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.9, delay: 0.75, ease: "easeInOut" }}
                />
              </svg>
            </span>
          </motion.h1>

          {/* Paragraph */}
          <motion.p
            variants={lineVariant}
            transition={{ duration: 0.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-7 max-w-2xl text-sm leading-relaxed text-white/88 sm:text-lg"
          >
            Trusted cake shop and bakery in Patankar Bazar, Gwalior. Delicious cakes, fresh pastries,
            tasty pizzas and customized cake designs for every special occasion.
          </motion.p>

          {/* CTAs */}
          <div className="mx-auto mt-9 grid max-w-md grid-cols-2 gap-2.5 sm:mt-11 sm:flex sm:max-w-none sm:items-center sm:justify-center sm:gap-4">
            <motion.a
              variants={lineVariant}
              transition={{ duration: 0.5, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
              href={`tel:${PHONE}`}
              onClick={() => showToast(`Calling ${BUSINESS.phone1}…`)}
              className="group shine flex items-center justify-center gap-1 whitespace-nowrap rounded-full bg-[linear-gradient(135deg,#E8C48A,#D4A055_55%,#B8863B)] min-h-[44px] px-3 py-2.5 text-sm font-bold leading-tight text-white shadow-[0_10px_24px_-8px_rgba(184,134,59,0.7)] transition-all duration-300 hover:-translate-y-0.5 sm:w-auto sm:gap-2 sm:px-8 sm:py-3.5 sm:text-sm"
            >
              <Phone className="h-3.5 w-3.5 shrink-0 group-hover:anim-ring sm:h-[18px] sm:w-[18px]" strokeWidth={2.5} />
              Call Now
            </motion.a>

            <motion.a
              variants={lineVariant}
              transition={{ duration: 0.5, delay: 0.53, ease: [0.22, 1, 0.36, 1] }}
              href={ORDER_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => showToast("Opening WhatsApp…")}
              className="group flex items-center justify-center gap-1 whitespace-nowrap min-h-[44px] rounded-full bg-white px-3 py-2.5 text-sm font-bold leading-tight text-[#6B3012] shadow-lg transition-all duration-300 hover:-translate-y-0.5 sm:w-auto sm:gap-2 sm:px-8 sm:py-3.5 sm:text-sm"
            >
              <FaWhatsapp
                className="h-3.5 w-3.5 shrink-0 text-[#25D366] group-hover:anim-wiggle sm:h-[18px] sm:w-[18px]"
              />
              WhatsApp
            </motion.a>

            <motion.div
              className="col-span-2"
              variants={lineVariant}
              transition={{ duration: 0.5, delay: 0.61, ease: [0.22, 1, 0.36, 1] }}
            >
              <Link
                to="/products"
                className="group flex items-center justify-center gap-1 whitespace-nowrap rounded-full border border-white/45 bg-white/12 min-h-[44px] px-3 py-2.5 text-sm font-bold leading-tight text-white backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/22 sm:w-auto sm:gap-2 sm:px-8 sm:py-3.5 sm:text-sm"
              >
                Explore Products
                <svg
                  className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1 sm:h-[18px] sm:w-[18px]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </Link>
            </motion.div>
          </div>

          {/* Trust strip */}
          <motion.ul
            variants={lineVariant}
            transition={{ duration: 0.6, delay: 0.72, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-9 flex max-w-2xl flex-wrap items-center justify-center gap-x-5 gap-y-2.5 text-[11px] font-medium text-white/75 sm:mt-11 sm:gap-x-8 sm:text-sm"
          >
            {TRUST.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-1.5">
                <Icon className="h-3.5 w-3.5 shrink-0 text-[#E8C48A] sm:h-4 sm:w-4" strokeWidth={2.2} />
                {label}
              </li>
            ))}
          </motion.ul>

          {/* Business info cards */}
          <motion.div
            variants={lineVariant}
            transition={{ duration: 0.6, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-8 grid max-w-md grid-cols-1 gap-2 sm:mt-12 sm:grid-cols-3 sm:max-w-none sm:gap-4"
          >
            <InfoCard
              icon={<Clock className="h-3 w-3 shrink-0 sm:h-5 sm:w-5" strokeWidth={2.5} />}
              label="Opening Hours"
              value={BUSINESS.openingHours}
              sub={BUSINESS.workingDays}
            />
            <InfoCard
              icon={<Phone className="h-3 w-3 shrink-0 sm:h-5 sm:w-5" strokeWidth={2.5} />}
              label="Contact"
              value={BUSINESS.phone1}
              sub="Call us to order"
            />
            <InfoCard
              icon={<MapPin className="h-3 w-3 shrink-0 sm:h-5 sm:w-5" strokeWidth={2.5} />}
              label="Location"
              value="Patankar Bazar, Gwalior"
              sub="Madhya Pradesh 474009"
            />
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.6 }}
        className="absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex"
        aria-hidden="true"
      >
        <span className="flex h-9 w-5 items-start justify-center rounded-full border border-white/45 p-1">
          <span className="h-1.5 w-1 rounded-full bg-[#E8C48A] anim-bob" />
        </span>
      </motion.div>
    </section>
  );
}

function InfoCard({ icon, label, value, sub }) {
  return (
    <div className="min-w-0 rounded-xl border border-white/25 bg-white/12 px-2 py-2.5 text-center backdrop-blur-md transition-colors duration-300 hover:bg-white/20 sm:rounded-2xl sm:px-5 sm:py-4">
      <div className="mb-1 flex items-center justify-center gap-1 text-[11px] font-bold uppercase leading-tight tracking-wider text-[#E8C48A] sm:mb-1.5 sm:gap-2 sm:text-[11px] sm:tracking-[0.15em]">
        {icon}
        <span className="min-w-0">{label}</span>
      </div>
      <p className="break-words text-sm font-bold leading-snug text-white sm:text-lg">{value}</p>
      <p className="mt-0.5 break-words text-xs leading-tight text-white/80 sm:mt-1">{sub}</p>
    </div>
  );
}