import React, { useEffect, useRef, useState } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import Navbar from './Components/Navbar';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Home from './Pages/Home';
import toast, { Toaster } from 'react-hot-toast';
import Footer from './Components/Footer';
import { useAppContext } from './Context/AppContext';
import Login from './Components/Login';
import AllProducts from './Pages/AllProducts';
import ProductCategory from './Pages/ProductCategory';
import ProductDetails from './Pages/ProductDetails';
import Cart from './Pages/Cart';
import PlaceOrder from './Pages/PlaceOrder';
import AddAddress from './Pages/AddAddress';
import MyOrders from './Pages/MyOrders';
import Profile from './Pages/Profile'; // New Profile Page
import BestSellers from './Pages/BestSellers';
import OffersAndDeals from './Pages/OffersAndDeals';
import Terms from './Pages/Terms';
import FAQs from './Pages/FAQs';
import DeliveryInformation from './Pages/DeliveryInformation';
import TrackOrder from './Pages/TrackOrder';
import ContactUs from './Pages/ContactUs';
import Wishlist from './Pages/Wishlist';
import Verify from './Pages/Verify';
import FishMarketBacklinks from './Pages/FishMarketBacklinks';
import { PUBLIC_GOOGLE_CLIENT_ID } from './Components/GoogleSignInButton';
import SellerLogIn from './Components/Seller/SellerLogIn';
import SellerLayout from './Pages/seller/SellerLayout';
import ProductList from './Pages/seller/ProductList';
import Orders from './Pages/seller/Orders';
import CategoryList from './Pages/seller/CategoryList';
import AddCategory from './Pages/seller/AddCategory';
import LoadingScreen from './Components/LoadingScreen';
import DeliveryZonePanel from './Pages/seller/DeliveryZonePanel';
import BillingLayout from './Pages/Billing/BillingLayout';
import BillingProtectedRoute from './Pages/Billing/BillingProtectedRoute';
import BillingDashboard from './Pages/Billing/BillingDashboard';
import BillGeneration from './Pages/Billing/BillGeneration';
import ManualBilling from './Pages/Billing/ManualBilling';
import ManualInvoicePreview from './Pages/Billing/ManualInvoicePreview';
import BillingOrders from './Pages/Billing/BillingOrders';
import OffersAdmin from './Pages/seller/Offers';
import CouponsAdmin from './Pages/seller/Coupons';
import Payments from './Pages/Admin/Payments';
import DeliveryPartners from './Pages/seller/DeliveryPartners';
import SellerBillings from './Pages/seller/SellerBillings';
import SalesReports from './Pages/seller/SalesReports';
import BillingLogin from './Pages/Billing/BillingLogin';
// Pages are already imported above, ensuring no duplicates

import ScrollToTop from './Components/ScrollToTop';
import CartPackAnimation from './Components/CartPackAnimation';
import ChatWidget from './Components/ChatWidget';
import DeliveryPopupNotification from './Components/DeliveryPopupNotification';
import InstallPrompt from './Components/pwa/InstallPrompt';
import OfflineIndicator from './Components/pwa/OfflineIndicator';
import UpdatePrompt from './Components/pwa/UpdatePrompt';

// Delivery Pages
import PartnerLogin from './Pages/delivery/PartnerLogin';
import PartnerDashboard from './Pages/delivery/PartnerDashboard';

// New Partner App Components
import PartnerLayout from './Pages/delivery/PartnerLayout';
import PartnerHome from './Pages/delivery/PartnerHome';
import PartnerOrders from './Pages/delivery/PartnerOrders';
import PartnerMap from './Pages/delivery/PartnerMap';
import PartnerEarnings from './Pages/delivery/PartnerEarnings';
import PartnerProfile from './Pages/delivery/PartnerProfile';

function App() {
  const location = useLocation();
  const isSellerPath = location.pathname.includes("seller");
  const isBillingPath = location.pathname.includes("billing");
  const isDeliveryPath = location.pathname.includes("delivery");
  const isAdminPath = isSellerPath || isBillingPath || isDeliveryPath;

  const { showUserLogin, isSeller, sellerChecked, apiLoading, packEvents, clearPackEvent, triggerCartCatch } = useAppContext();
  const [routeLoading, setRouteLoading] = useState(false);
  const prevPathRef = useRef(location.pathname);
  const isAdminPathRef = useRef(isAdminPath);

  useEffect(() => {
    isAdminPathRef.current = isAdminPath;
  }, [isAdminPath]);

  useEffect(() => {
    if (toast.__nrChatbotBridgeInstalled) return;
    toast.__nrChatbotBridgeInstalled = true;
    const origSuccess = toast.success.bind(toast);
    const origError = toast.error.bind(toast);

    const emitToChatbot = (msg, type) => {
      if (typeof window === 'undefined' || isAdminPathRef.current) return false;
      const text = typeof msg === 'string' ? msg : String(msg || '');
      if (!text) return false;
      window.dispatchEvent(new CustomEvent('nr:chatbot-notify', { detail: { text, type } }));
      return true;
    };

    toast.success = (msg, opts) => {
      if (emitToChatbot(msg, 'success')) return;
      return origSuccess(msg, opts);
    };
    toast.error = (msg, opts) => {
      if (emitToChatbot(msg, 'error')) return;
      return origError(msg, opts);
    };
  }, []);

  useEffect(() => {
    if (prevPathRef.current !== location.pathname) {
      prevPathRef.current = location.pathname;
      setRouteLoading(true);
      const timer = setTimeout(() => setRouteLoading(false), 480);
      return () => clearTimeout(timer);
    }
  }, [location.pathname]);

  return (
    <GoogleOAuthProvider clientId={PUBLIC_GOOGLE_CLIENT_ID}>
      <div className={`text-default min-h-screen overflow-x-hidden text-gray-700 bg-white ${isAdminPath ? 'admin-font' : 'customer-font'}`}>
        {(apiLoading || routeLoading) && <LoadingScreen />}
        <ScrollToTop />
        {!isAdminPath && <Navbar />}
        {showUserLogin && <Login />}
        <Toaster />
        <OfflineIndicator />
        <UpdatePrompt />
        <InstallPrompt />
        {!isAdminPath && (
          <>
            <CartPackAnimation
              packEvents={packEvents}
              onReachCart={triggerCartCatch}
              onComplete={clearPackEvent}
            />
            <DeliveryPopupNotification />
            <ChatWidget />
          </>
        )}
        <div className={`${isAdminPath ? "" : ""}`}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<AllProducts />} />
            <Route path="/products/:category" element={<ProductCategory />} />
            <Route path="/products/:category/:id" element={<ProductDetails />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/place-order" element={<PlaceOrder />} />
            <Route path="/add-address" element={<AddAddress />} />
            <Route path="/my-orders" element={<MyOrders />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/best-sellers" element={<BestSellers />} />
            <Route path="/offers" element={<OffersAndDeals />} />
            <Route path="/terms-and-conditions" element={<Terms />} />
            <Route path="/faqs" element={<FAQs />} />
            <Route path="/delivery-information" element={<DeliveryInformation />} />
            <Route path="/fish-market-guide" element={<FishMarketBacklinks />} />
            <Route path="/backlinks" element={<FishMarketBacklinks />} />
            <Route path="/track-order" element={<TrackOrder />} />
            <Route path="/track-order/:orderId" element={<TrackOrder />} />
            <Route path="/contact-us" element={<ContactUs />} />
            <Route path="/verify" element={<Verify />} />

            <Route
              path="/seller"
              element={
                !sellerChecked
                  ? <LoadingScreen />
                  : isSeller
                    ? <SellerLayout />
                    : <SellerLogIn />
              }>
              <Route index element={isSeller ? <Navigate to="/seller/product-list" replace /> : null} />
              <Route path="product-list" element={<ProductList />} />
              <Route path="orders" element={<Orders />} />
              <Route path="category-list" element={<CategoryList />} />
              <Route path="add-category" element={<AddCategory />} />
              <Route path="edit-category/:id" element={<AddCategory />} />
              <Route path="delivery-zones" element={<DeliveryZonePanel />} />
              <Route path="offers" element={<OffersAdmin />} />
              <Route path="coupons" element={<CouponsAdmin />} />
              <Route path="payments" element={<Payments />} />
              <Route path="delivery-partners" element={<DeliveryPartners />} />
              <Route path="billing" element={<SellerBillings />} />
              <Route path="sales-reports" element={<SalesReports />} />
            </Route>

            {/* Separate Billing Module Routes */}
            <Route path="/billing/login" element={<BillingLogin />} />
            <Route path="/billing" element={
              <BillingProtectedRoute>
                <BillingLayout />
              </BillingProtectedRoute>
            }>
              <Route index element={<BillingDashboard />} />
              <Route path="orders" element={<BillingOrders />} />
              <Route path="orders/:orderId" element={<BillGeneration />} />
              <Route path="manual" element={<ManualBilling />} />
              <Route path="invoice/preview" element={<ManualInvoicePreview />} />
            </Route>


            {/* Delivery Partner App Routes */}
            <Route path="/delivery/login" element={<PartnerLogin />} />

            {/* New Partner App Layout & Routes */}
            <Route path="/delivery" element={<PartnerLayout />}>
              <Route index element={<PartnerHome />} />
              <Route path="dashboard" element={<PartnerHome />} />
              <Route path="orders" element={<PartnerOrders />} />
              <Route path="map" element={<PartnerMap />} />
              <Route path="earnings" element={<PartnerEarnings />} />
              <Route path="profile" element={<PartnerProfile />} />
            </Route>

          </Routes>
        </div>
        {!isAdminPath && <Footer />}
      </div>
    </GoogleOAuthProvider>
  );
}

export default App;
