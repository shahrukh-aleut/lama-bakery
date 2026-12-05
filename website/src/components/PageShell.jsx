import Navbar from "./Navbar";
import Footer from "./Footer";

/* Navbar + content + footer, with the spacing the floating navbar needs */
export default function PageShell({ title, children, width = "max-w-7xl" }) {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-cream">
      <Navbar />
      <main className="pb-16 pt-28 sm:pt-32 lg:pt-36">
        <div className={`mx-auto px-4 sm:px-6 lg:px-8 ${width}`}>
          {title && (
            <h1 className="mb-6 font-heading text-2xl font-bold text-cocoa sm:mb-8 sm:text-3xl">
              {title}
            </h1>
          )}
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
