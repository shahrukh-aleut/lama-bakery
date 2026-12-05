import { FaWhatsapp } from "react-icons/fa";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Phone, ChevronDown, Home, Info, Cake, Mail, User, ShoppingCart } from "lucide-react";
import { useShop } from "../context/ShopContext";
import { BUSINESS, WHATSAPP_NUMBER } from "../data/content";

const NAV_LINKS = [
  { path: "/", label: "Home", icon: Home },
  { path: "/about", label: "About Us", icon: Info },
  { path: "/products", label: "Products", icon: Cake, hasDropdown: true },
  { path: "/contact", label: "Contact Us", icon: Mail },
];

const LOGO = "/assets/logo.png";
const PHONE = BUSINESS.phone1.replace(/\s/g, "");
const WHATSAPP = `https://wa.me/${WHATSAPP_NUMBER}?text=Hi%20Lama%20Bakery%2C%20I%20would%20like%20to%20place%20an%20order`;

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const { cartCount, session } = useShop();

  const isActive = (path) =>
    path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`);

  /* Scroll state — drives the subtle logo shrink (64px -> 54px) */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Close the mobile menu on route change */
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Floating pill navbar */}
      <header className="absolute top-0 left-0 z-50 w-full px-4 pt-4 lg:px-6">
        <nav
          className={`mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-3 overflow-visible rounded-full border border-[#EAD5BC] bg-[linear-gradient(90deg,#FFF7EC,#FFFBF5,#FFF4E6)] px-5 shadow-[0_10px_30px_rgba(74,33,18,0.12)] lg:h-[76px] xl:max-w-6xl ${
            scrolled ? "navbar--scrolled shadow-[0_18px_44px_-12px_rgba(74,33,18,0.3)]" : ""
          }`}
        >

          {/* Left: fixed-size circular logo */}
          <Link
            to="/"
            aria-label="Lama Bakery home"
            className="navbar-logo"
          >
            {logoFailed ? (
              <span className="flex flex-col items-center justify-center leading-none">
                <span className="font-serif text-[10px] font-bold italic text-[#6A3014]">
                  Lama
                </span>
                <span className="text-[6px] uppercase tracking-wider text-[#8A5A3B]">
                  Bakery
                </span>
              </span>
            ) : (
              <img
                src={LOGO}
                alt="Lama Bakery"
                width={92}
                height={92}
                onError={() => setLogoFailed(true)}
              />
            )}
          </Link>

          {/* Center: nav links */}
          <ul className="hidden list-none items-center gap-1.5 p-0 xl:flex 2xl:gap-2">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.path);
              const Icon = link.icon;
              return (
                <li key={link.path} className="relative">
                  <Link
                    to={link.path}
                    className={
                      active
                        ? "group relative flex items-center whitespace-nowrap rounded-full bg-[#6A3014] px-3 py-2.5 text-[13px] font-semibold text-white 2xl:px-4 2xl:text-sm"
                        : "group relative flex items-center whitespace-nowrap rounded-full px-3 py-2.5 text-[13px] font-semibold text-[#6A3014]/80 transition-colors hover:bg-[#F7EBDD] hover:text-[#6A3014] 2xl:px-4 2xl:text-sm"
                    }
                  >
                    {/* This tab's icon: always on the open page, otherwise on hover */}
                    <Icon
                      aria-hidden="true"
                      className={`h-4 shrink-0 transition-all duration-200 ${
                        active
                          ? "mr-1.5 w-4 opacity-100"
                          : "w-0 opacity-0 group-hover:mr-1.5 group-hover:w-4 group-hover:opacity-100 group-focus-visible:mr-1.5 group-focus-visible:w-4 group-focus-visible:opacity-100"
                      }`}
                      strokeWidth={2.5}
                    />
                    {link.label}
                    {link.hasDropdown && (
                      <ChevronDown
                        className={`ml-1.5 h-3.5 w-3.5 ${active ? "text-white" : "text-[#6A3014]/70"}`}
                        strokeWidth={2.5}
                      />
                    )}
                    {active && (
                      <span className="absolute -bottom-[3px] left-1/2 h-[3px] w-6 -translate-x-1/2 rounded-full bg-[#E2A856]" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Right: CTAs */}
          <div className="flex shrink-0 items-center gap-2 lg:gap-2.5">
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-[#6A3014] bg-white px-3.5 py-2.5 text-[13px] font-bold text-[#6A3014] transition-colors hover:bg-[#6A3014] hover:text-white sm:flex xl:px-4 xl:text-sm 2xl:px-5"
            >
              <FaWhatsapp className="h-4 w-4 shrink-0 text-green-600" />
              WhatsApp
            </a>
            <a
              href={`tel:${PHONE}`}
              className="hidden items-center gap-1.5 whitespace-nowrap rounded-full bg-[#6A3014] px-3.5 py-2.5 text-[13px] font-bold text-white transition-colors hover:bg-[#4A2112] sm:flex xl:px-4 xl:text-sm 2xl:px-5"
            >
              <Phone className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              Call Now
            </a>
            <Link
              to={session ? "/profile" : "/login"}
              aria-label={session ? "My profile" : "Sign in"}
              title={session ? "My profile" : "Sign in"}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#EAD5BC] bg-white text-[#6A3014] transition-colors hover:bg-[#6A3014] hover:text-white"
            >
              <User className="h-5 w-5" strokeWidth={2.5} />
            </Link>
            <Link
              to="/cart"
              aria-label={`Cart, ${cartCount} items`}
              title="Cart"
              className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#EAD5BC] bg-white text-[#6A3014] transition-colors hover:bg-[#6A3014] hover:text-white"
            >
              <ShoppingCart className="h-5 w-5" strokeWidth={2.5} />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D62828] px-1 text-[10px] font-bold text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setIsOpen(true)}
              aria-label="Open menu"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#EAD5BC] bg-[#F7EBDD] text-[#6A3014] xl:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={2.5} />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile menu */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[60] overflow-y-auto overscroll-contain bg-[#2D1B16]/95 backdrop-blur-sm xl:hidden"
          onClick={() => setIsOpen(false)}
        >
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close menu"
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white"
          >
            <X className="h-5 w-5" strokeWidth={2.5} />
          </button>

          <div
            className="flex min-h-full flex-col items-center justify-center gap-2 px-6 py-16 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={LOGO}
              alt="Lama Bakery"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className="preloader-logo mb-6"
            />

            {NAV_LINKS.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={
                  isActive(link.path)
                    ? "w-full max-w-xs rounded-full bg-[#E2A856] py-3.5 text-base font-bold text-[#2D1B16]"
                    : "w-full max-w-xs rounded-full py-3.5 text-base font-semibold text-white/90"
                }
              >
                {link.label}
              </Link>
            ))}

            <div className="mt-8 w-full max-w-xs space-y-3">
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-full bg-white py-3.5 text-base font-bold text-[#6A3014]"
              >
                <FaWhatsapp className="h-5 w-5 text-green-600" />
                WhatsApp Order
              </a>
              <a
                href={`tel:${PHONE}`}
                className="flex items-center justify-center gap-2 rounded-full bg-[#743817] py-3.5 text-base font-bold text-white"
              >
                <Phone className="h-5 w-5" strokeWidth={2.5} />
                Call {BUSINESS.phone1}
              </a>
              <p className="pt-2 text-sm text-white/60">
                {BUSINESS.openingHours} · {BUSINESS.workingDays}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}