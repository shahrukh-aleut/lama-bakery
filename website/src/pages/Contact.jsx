
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SectionHeader from "../components/SectionHeader";
import EnquiryForm from "../components/EnquiryForm";

import {
  Phone,
  MapPin,
  Clock,
  ExternalLink,
} from "lucide-react";

import { FaFacebookF, FaInstagram, FaWhatsapp } from "react-icons/fa";

import { BUSINESS, WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from "../data/content";

export default function Contact() {
  const mapQuery = encodeURIComponent(BUSINESS.address);

  const mapEmbedUrl = `https://maps.google.com/maps?q=${mapQuery}&z=16&output=embed`;

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`;

  const whatsappNumber = WHATSAPP_NUMBER;

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-cream">
      <Navbar />

      <main className="pb-16 pt-28 sm:pb-20 sm:pt-32 lg:pb-24 lg:pt-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          {/* Page Heading */}
          <SectionHeader
            title="Contact Us"
            subtitle="We would love to hear from you. Visit us or get in touch through any of the channels below."
          />

          {/* Contact + Enquiry Form */}
          <div className="mt-8 grid grid-cols-1 gap-6 sm:mt-12 lg:grid-cols-3 lg:gap-10">

            {/* Left Side - Contact Information */}
            <div className="space-y-5 sm:space-y-6 lg:col-span-1">

              {/* Contact Information Card */}
              <div className="rounded-2xl border border-bakery bg-white p-5 shadow-sm sm:rounded-3xl sm:p-8">

                <h3 className="mb-6 text-lg font-bold text-cocoa sm:mb-8 sm:text-xl font-heading">
                  Lama Bakery
                </h3>

                <div className="space-y-5 sm:space-y-7">

                  {/* Phone */}
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 bg-[#F7EBDD] border border-[#EAD5BC] rounded-2xl flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5 text-[#6A3014]" />
                    </div>

                    <div>
                      <p className="text-text-dark font-semibold">
                        Call Us
                      </p>

                      <a
                        href={`tel:${BUSINESS.phone1.replace(/\s/g, "")}`}
                        className="block py-1.5 text-text-light text-sm mt-1 hover:text-caramel transition-colors"
                      >
                        {BUSINESS.phone1}
                      </a>
                    </div>
                  </div>

                  {/* WhatsApp */}
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 bg-[#F7EBDD] border border-[#EAD5BC] rounded-2xl flex items-center justify-center shrink-0">
                      <FaWhatsapp className="w-5 h-5 text-[#6A3014]" />
                    </div>

                    <div>
                      <p className="text-text-dark font-semibold">
                        WhatsApp
                      </p>

                      <a
                        href={`https://wa.me/${whatsappNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block py-1.5 text-text-light text-sm mt-1 hover:text-caramel transition-colors"
                      >
                        {WHATSAPP_DISPLAY}
                      </a>
                    </div>
                  </div>

                  {/* Address */}
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 bg-[#F7EBDD] border border-[#EAD5BC] rounded-2xl flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5 text-[#6A3014]" />
                    </div>

                    <div>
                      <p className="text-text-dark font-semibold">
                        Address
                      </p>

                      <p className="text-text-light text-sm leading-relaxed mt-2">
                        {BUSINESS.address}
                      </p>
                    </div>
                  </div>

                  {/* Opening Hours */}
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 bg-[#F7EBDD] border border-[#EAD5BC] rounded-2xl flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5 text-[#6A3014]" />
                    </div>

                    <div>
                      <p className="text-text-dark font-semibold">
                        Opening Hours
                      </p>

                      <p className="text-text-light text-sm mt-2">
                        {BUSINESS.openingHours}
                      </p>

                      <p className="text-text-light text-sm mt-1">
                        {BUSINESS.workingDays}
                      </p>
                    </div>
                  </div>

                </div>
              </div>

              {/* Social Media Card */}
              <div className="rounded-2xl border border-bakery bg-white p-5 shadow-sm sm:rounded-3xl sm:p-8">

                <h3 className="mb-5 text-lg font-bold text-cocoa sm:mb-6 sm:text-xl font-heading">
                  Follow Us
                </h3>

                <div className="space-y-2.5 sm:space-y-3">

                  <SocialLink
                    href={BUSINESS.instagram}
                    label="Instagram"
                    sub={BUSINESS.instagramUsername}
                    icon={<FaInstagram size={19} />}
                  />

                  <SocialLink
                    href={BUSINESS.facebook}
                    label="Facebook"
                    sub="Lama Bakery Gwalior"
                    icon={<FaFacebookF size={18} />}
                  />

                  <SocialLink
                    href={BUSINESS.googleBusinessProfile}
                    label="Google Business"
                    sub="View reviews & location"
                    icon={<span className="font-bold text-lg">G</span>}
                  />

                </div>
              </div>

            </div>

            {/* Right Side - Enquiry Form */}
            <div className="lg:col-span-2">

              <div className="h-full rounded-2xl border border-bakery bg-white p-5 shadow-sm sm:rounded-3xl sm:p-8 lg:p-10">

                <div className="mb-6 sm:mb-8">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-caramel sm:text-xs">
                    GET IN TOUCH
                  </span>

                  <h2 className="mt-2 text-xl font-bold text-cocoa sm:mt-3 sm:text-2xl md:text-3xl font-heading">
                    Send Us an Enquiry
                  </h2>

                  <p className="mt-2 text-sm leading-relaxed text-text-light sm:mt-3 sm:text-base">
                    Have a question about our products or services?
                    Fill out the form below and our team will get
                    back to you as soon as possible.
                  </p>
                </div>

                <EnquiryForm />

              </div>
            </div>

          </div>

          {/* Google Maps - Full Width */}
          <div className="mt-8 overflow-hidden rounded-2xl border border-bakery bg-white shadow-sm sm:mt-12 sm:rounded-3xl">

            {/* Map Header */}
            <div className="p-5 sm:p-8">

              <div className="flex items-start justify-between gap-3 sm:items-center sm:gap-4">

                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-caramel sm:text-xs">
                    FIND OUR BAKERY
                  </span>

                  <h3 className="mt-1.5 text-xl font-bold text-cocoa sm:mt-2 sm:text-2xl md:text-3xl font-heading">
                    Visit Lama Bakery
                  </h3>

                  <p className="mt-1.5 text-xs text-text-light sm:mt-2 sm:text-sm">
                    We'd love to welcome you. Find us on the map.
                  </p>
                </div>

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F7EBDD] sm:h-14 sm:w-14 sm:rounded-2xl">
                  <MapPin className="h-5 w-5 text-[#6A3014] sm:h-6 sm:w-6" />
                </div>

              </div>
            </div>

            {/* Embedded Map */}
            <div className="mb-5 px-4 sm:mb-6 sm:px-8">

              <div className="relative h-[240px] w-full overflow-hidden rounded-xl border border-bakery bg-[#F7EBDD] shadow-lg sm:h-[360px] sm:rounded-2xl lg:h-[440px]">

                <iframe
                  title="Lama Bakery Google Maps Location"
                  src={mapEmbedUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />

              </div>
            </div>

            {/* Map Footer */}
            <div className="p-5 sm:p-8">

              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center sm:gap-5">

                <div className="flex items-start gap-3">

                  <div className="w-10 h-10 rounded-xl bg-[#F7EBDD] flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-[#6A3014]" />
                  </div>

                  <div>
                    <p className="text-cocoa font-bold text-sm">
                      Our Location
                    </p>

                    <p className="text-text-light text-sm mt-1 leading-relaxed">
                      {BUSINESS.address}
                    </p>
                  </div>

                </div>

                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-caramel px-5 py-3 text-xs font-bold text-white shadow-lg shadow-caramel/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-chocolate sm:w-auto sm:px-6 sm:py-3.5 sm:text-sm"
                >
                  <MapPin className="h-4 w-4 shrink-0" />
                  Get Directions
                  <ExternalLink className="h-4 w-4 shrink-0" />
                </a>

              </div>
            </div>

          </div>

        </div>
      </main>
      <Footer />
    </div>
  );
}


/* Social Media Link Component */
function SocialLink({ href, label, sub, icon }) {
  return (
    <a
      href={href || "#"}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center justify-between gap-2 rounded-xl border border-bakery bg-[#FFFCF8] p-3 transition-all duration-300 hover:border-[#D9B58E] hover:bg-[#F7EBDD] sm:gap-3 sm:rounded-2xl sm:p-4"
    >

      <div className="flex min-w-0 items-center gap-3 sm:gap-4">

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F7EBDD] text-[#6A3014] transition-colors group-hover:bg-white sm:h-10 sm:w-10 sm:rounded-xl">
          {icon}
        </div>

        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-cocoa sm:text-sm">
            {label}
          </p>

          <p className="mt-0.5 truncate text-[10px] text-text-light sm:mt-1 sm:text-xs">
            {sub}
          </p>
        </div>

      </div>

      <span className="shrink-0 text-text-light transition-colors group-hover:text-caramel">
        →
      </span>

    </a>
  );
}
