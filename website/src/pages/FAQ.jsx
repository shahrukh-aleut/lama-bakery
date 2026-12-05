import { FaWhatsapp } from "react-icons/fa";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Phone } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SectionHeader from "../components/SectionHeader";
import { FAQS, BUSINESS, WHATSAPP_NUMBER } from "../data/content";

export default function FAQ() {
  const [openId, setOpenId] = useState(null);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-cream">
      <Navbar />

      <main className="pb-16 pt-28 sm:pb-20 sm:pt-32 lg:pb-24 lg:pt-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Frequently Asked Questions"
            subtitle="Find answers to common questions about Lama Bakery, Gwalior."
          />

          <div className="mx-auto max-w-3xl space-y-3 sm:space-y-4">
            {FAQS.map((faq, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-bakery bg-white shadow-sm transition-all hover:shadow-xl sm:rounded-3xl"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(openId === index ? null : index)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left transition-all sm:px-8 sm:py-6"
                  aria-expanded={openId === index}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-caramel/10 text-xs font-bold text-caramel sm:h-10 sm:w-10 sm:rounded-2xl sm:text-lg">
                      Q{index + 1}
                    </div>
                    <span className="text-sm font-medium text-cocoa sm:text-base">
                      {faq.q}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-cocoa transition-transform duration-300 sm:h-5 sm:w-5 ${
                      openId === index ? "rotate-180" : ""
                    }`}
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </button>
                <AnimatePresence mode="wait">
                  {openId === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-bakery/50 px-4 py-3.5 sm:px-8 sm:py-4"
                    >
                      <p className="text-xs leading-relaxed text-text-light sm:text-sm">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-2xl border border-text-dark/20 bg-cocoa p-6 sm:mt-20 sm:rounded-3xl sm:p-8 lg:p-12">
            <h3 className="mb-3 text-xl font-bold text-white sm:mb-4 sm:text-2xl md:text-3xl font-heading">
              Still have questions?
            </h3>
            <p className="mb-6 text-sm leading-relaxed text-beige/80 sm:mb-8 sm:text-base">
              Contact Lama Bakery directly and our team will be happy to help you with your enquiry.
            </p>
            <div className="space-y-3 sm:space-y-5">
              <ContactItem
                icon={<Phone className="h-4 w-4 text-caramel sm:h-5 sm:w-5" />}
                label="Call Us"
                value={
                  <a
                    href={`tel:${BUSINESS.phone1.replace(/\s/g, "")}`}
                    className="inline-block py-1.5 font-medium text-white transition-colors hover:text-caramel"
                  >
                    {BUSINESS.phone1}
                  </a>
                }
              />
              <ContactItem
                icon={<FaWhatsapp className="h-4 w-4 text-caramel sm:h-5 sm:w-5" />}
                label="WhatsApp"
                value={
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hi%20Lama%20Bakery%2C%20I%20have%20a%20question%20about%20your%20products`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block py-1.5 font-medium text-white transition-colors hover:text-caramel"
                  >
                    Message Us
                  </a>
                }
              />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function ContactItem({ icon, label, value }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm sm:gap-4 sm:text-base">
      <span className="shrink-0">{icon}</span>
      <span className="text-beige/80">{label}</span>
      {value}
    </div>
  );
}
