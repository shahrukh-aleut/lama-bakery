import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import Home from "./pages/Home";
import Products from "./pages/Products";
import RequireCustomer from "./components/RequireCustomer";
import CartDrawer from "./components/CartDrawer";
import { ShopProvider } from "./context/ShopContext";

/* Global widgets */
import ScrollProgress, { ScrollTop } from "./components/ScrollProgress";
import WhatsAppFab from "./components/WhatsAppFab";
import { ToastProvider } from "./components/ui/Toast";

/*
 * Home and the shop come with the first download. Every other page is fetched
 * when it is opened, so shoppers never download the admin panel or Firebase.
 */
const About = lazy(() => import("./pages/About"));
const ProductDetails = lazy(() => import("./pages/ProductDetails"));
const Contact = lazy(() => import("./pages/Contact"));
const FAQ = lazy(() => import("./pages/FAQ"));
const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));
const Orders = lazy(() => import("./pages/Orders"));
const Profile = lazy(() => import("./pages/Profile"));
const Login = lazy(() => import("./pages/Login"));
const AdminLogin = lazy(() => import("./admin/AdminLogin"));
const AdminDashboard = lazy(() => import("./admin/Dashboard"));
const AdminSettings = lazy(() => import("./admin/Settings"));
const OrderManagement = lazy(() => import("./admin/OrderManagement"));
const ProductManagement = lazy(() => import("./admin/ProductManagement"));
const CustomerManagement = lazy(() => import("./admin/CustomerManagement"));
const CustomerDetails = lazy(() => import("./admin/CustomerDetails"));
const CouponManagement = lazy(() => import("./admin/CouponManagement"));
const CategoryManagement = lazy(() => import("./admin/CategoryManagement"));
const EnquiryManagement = lazy(() => import("./admin/EnquiryManagement"));
const BannerManagement = lazy(() => import("./admin/BannerManagement"));

function App() {
  return (
    <HelmetProvider>
      <ToastProvider>
        <ShopProvider>
        <BrowserRouter>
          <div className="w-full overflow-x-hidden">
            <ScrollProgress />

            <Suspense fallback={<div className="min-h-screen bg-cream" aria-busy="true" />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/products" element={<Products />} />
              <Route path="/products/cakes" element={<Products />} />
              <Route path="/products/accessories" element={<Products />} />
              <Route path="/cart" element={<RequireCustomer><Cart /></RequireCustomer>} />
              <Route path="/checkout" element={<RequireCustomer><Checkout /></RequireCustomer>} />
              <Route path="/orders" element={<RequireCustomer><Orders /></RequireCustomer>} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/profile" element={<RequireCustomer><Profile /></RequireCustomer>} />
              <Route path="/admin/customers" element={<CustomerManagement />} />
              <Route path="/admin/customers/:id" element={<CustomerDetails />} />
              <Route path="/admin/coupons" element={<CouponManagement />} />
              <Route path="/products/:id" element={<ProductDetails />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/login" element={<Login />} />
              <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/settings" element={<AdminSettings />} />
              <Route path="/admin/orders" element={<OrderManagement />} />
              <Route path="/admin/products" element={<ProductManagement />} />
              <Route path="/admin/categories" element={<CategoryManagement />} />
              <Route path="/admin/enquiries" element={<EnquiryManagement />} />
              <Route path="/admin/banners" element={<BannerManagement />} />
            </Routes>
            </Suspense>

            <CartDrawer />
            <WhatsAppFab />
            <ScrollTop />
          </div>
        </BrowserRouter>
        </ShopProvider>
      </ToastProvider>
    </HelmetProvider>
  );
}

export default App;