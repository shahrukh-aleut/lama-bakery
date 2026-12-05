import { FaWhatsapp } from "react-icons/fa";
import { Link } from "react-router-dom";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Truck,
  Cake,
  LayoutGrid,
  ChevronRight,
} from "lucide-react";
import { BUSINESS, WHATSAPP_NUMBER } from "../data/content";

// Social Media Icons
function SocialIcon({ name }) {
  const common = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "currentColor",
    "aria-hidden": true,
  };

  switch (name) {
    case "Instagram":
      return (
        <svg {...common}>
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="5"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
          />
          <circle
            cx="12"
            cy="12"
            r="4"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
          />
          <circle cx="17.5" cy="6.5" r="1.2" />
        </svg>
      );

    case "Facebook":
      return (
        <svg {...common}>
          <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.6V3.9c-.8-.1-1.6-.2-2.5-.2-2.5 0-4.2 1.5-4.2 4.3V10H7.2v3h2.8v8h3.5Z" />
        </svg>
      );

    case "Google":
      return (
        <svg {...common}>
          <path
            fill="#4285F4"
            d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.8 3-4.3 3-7.3Z"
          />
          <path
            fill="#34A853"
            d="M12 22c2.7 0 5-.9 6.7-2.5l-3.2-2.5c-.9.6-2.1 1-3.5 1-2.7 0-5-1.8-5.8-4.2H3v2.6A10 10 0 0 0 12 22Z"
          />
          <path
            fill="#FBBC05"
            d="M6.2 13.8a6 6 0 0 1 0-3.6V7.6H3a10 10 0 0 0 0 8.8l3.2-2.6Z"
          />
          <path
            fill="#EA4335"
            d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A9.7 9.7 0 0 0 12 2a10 10 0 0 0-9 5.6l3.2 2.6C7 7.8 9.3 6 12 6Z"
          />
        </svg>
      );

    case "WhatsApp":
      return <FaWhatsapp size={22} aria-hidden="true" />;

    default:
      return null;
  }
}

export default function Footer() {
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    BUSINESS.address
  )}`;

  const whatsappNumber = WHATSAPP_NUMBER;

  const socialLinks = [
    { name: "Instagram", href: BUSINESS.instagram },
    { name: "Facebook", href: BUSINESS.facebook },
    { name: "Google", href: BUSINESS.googleBusinessProfile },
    { name: "WhatsApp", href: `https://wa.me/${whatsappNumber}` },
  ];

  const quickLinks = [
    { name: "Home", path: "/" },
    { name: "About Us", path: "/about" },
    { name: "Products", path: "/products" },
    { name: "Contact Us", path: "/contact" },
  ];

  const products = [
    { name: "Cakes", slug: "cakes" },
    { name: "Cake Accessories", slug: "accessories" },
  ];

  return (
    <footer className="relative w-full bg-[#4A2112] text-[#FFF4E8] mt-20 sm:mt-28">
      {/* Top Curved Double Wave (Visible above footer without clipping) */}
      <div className="pointer-events-none absolute top-0 left-0 w-full overflow-hidden leading-none -translate-y-[98%] z-10">
        <svg
          viewBox="0 0 1440 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-14 sm:h-20 md:h-24 lg:h-28 block"
          preserveAspectRatio="none"
        >
          {/* Darker warm brown wave accent on right side */}
          <path
            d="M0 78C260 12 490 42 740 76C990 110 1220 14 1440 24V120H0V78Z"
            fill="#3B190D"
          />
          {/* Golden cream wave border */}
          <path
            d="M0 68C250 8 485 48 735 76C985 104 1220 26 1440 44V120H0V68Z"
            fill="#E2B475"
          />
          {/* Main footer dark brown wave fill */}
          <path
            d="M0 76C250 16 485 56 735 84C985 112 1220 34 1440 52V120H0V76Z"
            fill="#4A2112"
          />
        </svg>
      </div>

      {/* Subtle Dotted Background */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage: "radial-gradient(#F2C078 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      {/* Main Footer Content */}
      <div className="relative w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-8 sm:pt-10 pb-14 sm:pb-20 lg:pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 items-start">
          {/* Column 1: Brand, Tagline, Socials & Heart Divider */}
          <div className="lg:col-span-4 min-w-0">
            <Link to="/" className="mb-5 inline-block">
              <img
                src="/assets/logo.png"
                alt="Lama Bakery"
                className="h-[88px] sm:h-[104px] lg:h-[116px] w-auto max-w-[260px] sm:max-w-[300px] lg:max-w-[320px] object-contain object-left transition-transform duration-300 hover:scale-[1.02]"
                loading="lazy"
              />
            </Link>

            <p className="text-[#EAD4BE]/90 text-sm leading-7 mb-6 max-w-xs">
              Enjoy delicious cakes, pizzas and pastries, beautifully
              customized for your special moments.
            </p>

            {/* Social Icons */}
            <div className="flex flex-wrap items-center gap-3.5">
              {socialLinks.map(({ name, href }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                  title={name}
                  className="w-11 h-11 rounded-full bg-[#FFF4E8]
                    text-[#4A2112] flex items-center justify-center
                    hover:bg-[#E8B66E] hover:-translate-y-1
                    active:scale-95 transition-all duration-300 shadow-sm
                    focus-visible:outline focus-visible:outline-2
                    focus-visible:outline-offset-2 focus-visible:outline-[#E8B66E]"
                >
                  <SocialIcon name={name} />
                </a>
              ))}
            </div>

            {/* Decorative Heart Divider with Dots */}
            <div className="flex items-center gap-2.5 mt-7 max-w-[235px] text-[#E8B66E]">
              <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#C89352]" />
              <span className="w-1 h-1 rounded-full bg-[#E8B66E]" />
              <span className="text-base leading-none select-none px-0.5">
                ♡
              </span>
              <span className="w-1 h-1 rounded-full bg-[#E8B66E]" />
              <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#C89352]" />
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-2 min-w-0 lg:pt-3">
            <h3 className="font-serif text-xl font-bold text-white mb-5 sm:mb-6 flex items-center gap-2.5">
              <Cake size={20} className="text-[#E8B66E] shrink-0" />
              Quick Links
            </h3>

            <ul className="space-y-1 sm:space-y-3.5">
              {quickLinks.map((item) => (
                <li key={item.name}>
                  <Link
                    to={item.path}
                    className="group inline-flex min-h-[40px] items-center gap-2.5 sm:min-h-0
                      text-sm text-[#EAD4BE]/90 hover:text-[#F3C47D]
                      transition-colors"
                  >
                    <ChevronRight
                      size={15}
                      className="text-[#E8B66E] group-hover:translate-x-1 transition-transform shrink-0"
                    />
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Our Products */}
          <div className="lg:col-span-3 min-w-0 lg:pt-3 lg:pl-4">
            <h3 className="font-serif text-xl font-bold text-white mb-5 sm:mb-6 flex items-center gap-2.5">
              <LayoutGrid size={20} className="text-[#E8B66E] shrink-0" />
              Our Products
            </h3>

            <ul className="space-y-1 sm:space-y-3.5">
              {products.map((item) => (
                <li key={item.slug}>
                  <Link
                    to={`/products?category=${item.slug}`}
                    className="group inline-flex min-h-[40px] items-center gap-2.5 sm:min-h-0
                      text-sm text-[#EAD4BE]/90 hover:text-[#F3C47D]
                      transition-colors"
                  >
                    <ChevronRight
                      size={15}
                      className="text-[#E8B66E] group-hover:translate-x-1 transition-transform shrink-0"
                    />
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>

            <ul className="mt-4 space-y-3.5 border-t border-[#A66D3B]/40 pt-4">
              <li className="flex items-start gap-2.5">
                <Truck size={15} className="mt-1 shrink-0 text-[#E8B66E]" />

                <p className="text-sm leading-6 text-[#EAD4BE]/90">
                  <span className="font-medium text-white">
                    Home Delivery Available
                  </span>
                  <span className="mx-2 text-[#E8B66E]">|</span>
                  Across Gwalior
                </p>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact Us */}
          <div className="lg:col-span-3 min-w-0 lg:pt-3">
            <h3 className="font-serif text-xl font-bold text-white mb-5 sm:mb-6 flex items-center gap-2.5">
              <Phone size={20} className="text-[#E8B66E] shrink-0" />
              Contact Us
            </h3>

            <ul className="space-y-4">
              {/* Phone */}
              <li className="flex items-start gap-3 min-w-0">
                <Phone size={18} className="text-[#E8B66E] mt-1 shrink-0" />

                <div className="text-sm leading-6 text-[#EAD4BE]/90 min-w-0">
                  <a
                    href={`tel:${BUSINESS.phone1.replace(/\D/g, "")}`}
                    className="block py-1 text-white font-medium hover:text-[#F3C47D] break-words sm:py-0"
                  >
                    {BUSINESS.phone1}
                  </a>
                </div>
              </li>

              {/* Email */}
              <li className="flex items-start gap-3 min-w-0">
                <Mail size={18} className="text-[#E8B66E] mt-1 shrink-0" aria-hidden="true" />

                <a
                  href={`mailto:${BUSINESS.email}`}
                  className="min-w-0 py-1 text-sm leading-6 text-[#EAD4BE]/90 hover:text-[#F3C47D] [overflow-wrap:anywhere] sm:py-0"
                >
                  {BUSINESS.email}
                </a>
              </li>

              {/* Address */}
              <li className="flex items-start gap-3 min-w-0">
                <MapPin size={18} className="text-[#E8B66E] mt-1 shrink-0" />

                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm leading-6 text-[#EAD4BE]/90 hover:text-[#F3C47D] break-words"
                >
                  {BUSINESS.address}
                </a>
              </li>

              {/* Opening Hours */}
              <li className="flex items-start gap-3">
                <Clock size={18} className="text-[#E8B66E] mt-1 shrink-0" />

                <p className="text-sm leading-6 text-[#EAD4BE]/90">
                  <span className="font-medium text-white">
                    {BUSINESS.openingHours}
                  </span>
                  <span className="mx-2 text-[#E8B66E]">|</span>
                  {BUSINESS.workingDays}
                </p>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="relative bg-[#35170D] border-t border-[#A66D3B]/30">
        {/* Center Dessert Graphic Overlapping Top Border */}
        <img
          src="/assets/footer-desserts.png"
          alt=""
          aria-hidden="true"
          onError={(e) => (e.currentTarget.style.display = "none")}
          className="hidden md:block pointer-events-none select-none
            absolute left-1/2 -translate-x-1/2 -top-20 lg:-top-24
            h-28 lg:h-36 object-contain z-20"
        />

        <div className="mx-auto max-w-7xl px-5 py-4 sm:px-8 sm:py-5 lg:px-10">
          <div className="flex flex-col items-center justify-center gap-3">
            <p className="mx-auto max-w-full text-center text-[11px] leading-6 text-[#EAD4BE]/85 sm:text-xs lg:text-sm">
              © {new Date().getFullYear()} {BUSINESS.name}. All rights reserved.
              <span className="mx-2 text-[#E8B66E]">|</span>
              Designed with ❤️ in Gwalior
            </p>

            <div className="hidden items-center justify-center gap-2 lg:flex">
              <span className="h-[1px] w-16 bg-gradient-to-r from-transparent to-[#C89352]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#E8B66E]" />
              <span className="h-[1px] w-16 bg-gradient-to-l from-transparent to-[#C89352]" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}