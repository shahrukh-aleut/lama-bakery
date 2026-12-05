import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function CategoryManagement() {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-cream">
      <Navbar />

      <main className="pb-12 pt-28 sm:pt-32 lg:pb-16 lg:pt-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="mb-6 text-xl font-bold text-cocoa sm:mb-8 sm:text-2xl font-heading">
            Category Management
          </h1>
          <div className="rounded-2xl border border-bakery bg-white p-5 shadow-sm sm:rounded-3xl sm:p-8">
            <p className="text-sm text-text-light sm:text-base">
              Manage product categories here.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}