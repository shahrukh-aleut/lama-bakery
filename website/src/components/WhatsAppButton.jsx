import { FaWhatsapp } from "react-icons/fa";
import { WHATSAPP_NUMBER } from "../data/content";

export default function WhatsAppButton() {
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=Hi%20Lama%20Bakery%2C%20I%20would%20like%20to%20enquire%20about%20your%20products.`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-green-500 text-white shadow-lg shadow-green-600/30 transition-transform hover:scale-105 hover:bg-green-600 sm:bottom-6 sm:right-6 sm:h-14 sm:w-14"
    >
      <FaWhatsapp className="h-6 w-6 sm:h-7 sm:w-7" />
    </a>
  );
}