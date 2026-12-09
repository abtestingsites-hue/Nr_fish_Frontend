import React, { useState } from "react";
import { useAppContext } from "../../Context/AppContext";
import { assets } from "../../assets/assets";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Package, LayoutGrid, Map, Receipt, ClipboardList, Percent, Ticket,
  LogOut, Truck, Menu, X, Bell, ExternalLink, FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function SellerLayout() {
  const { axios, navigate, setIsSeller } = useAppContext();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const sidebarLinks = [
    { name: "Product Listing", path: "/seller/product-list", icon: Package },
    { name: "Categories", path: "/seller/category-list", icon: LayoutGrid },
    { name: "Delivery Zones", path: "/seller/delivery-zones", icon: Map },
    { name: "Billings", path: "/seller/billing", icon: Receipt },
    { name: "Orders", path: "/seller/orders", icon: ClipboardList },
    { name: "Offers & Deals", path: "/seller/offers", icon: Percent },
    { name: "Coupons", path: "/seller/coupons", icon: Ticket },
    { name: "Delivery Partners", path: "/seller/delivery-partners", icon: Truck },
    { name: "Sales Reports", path: "/seller/sales-reports", icon: FileText },
  ];

  const activeTitle = (() => {
    const seg = location.pathname.replace(/\/+$/, '').split('/').pop();
    if (!seg || seg === 'seller') return 'Product Listing';
    const match = sidebarLinks.find((l) => l.path === location.pathname);
    return match ? match.name : seg.replace(/-/g, ' ');
  })();

  const logout = async () => {
    try {
      const { data } = await axios.get('/api/seller/logout');
      try { localStorage.removeItem('nr_seller_token'); } catch {}
      setIsSeller(false);
      if (data.success) {
        toast.success(data.message);
        navigate('/');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      try { localStorage.removeItem('nr_seller_token'); } catch {}
      setIsSeller(false);
      toast.error(error.message);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-['Outfit',sans-serif] text-gray-900">
      {/* MOBILE MENU OVERLAY */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm md:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* SIDEBAR - UNIFIED OCEAN-EMERALD THEME */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-[#071f17] via-[#0b2a20] to-[#06151c] text-white shadow-2xl border-r border-white/10 flex flex-col transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* BRAND HEADER */}
        <div className="flex items-center justify-between p-6 pb-4">
          <Link to="/" className="flex items-center gap-3 min-w-0">
            <img
              src={assets.Logo}
              alt="NR Fish Market"
              className="w-12 h-10 object-contain bg-transparent shrink-0"
            />
            <div className="min-w-0">
              <p className="brand-font text-[17px] text-white leading-tight truncate">
                NR Fish Market
              </p>
              <span className="text-[10px] font-bold text-[#42cbf5] tracking-widest uppercase block mt-0.5">
                Admin Portal
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            className="md:hidden text-gray-300 hover:text-white cursor-pointer"
          >
            <X size={22} />
          </button>
        </div>

        {/* NAVIGATION LINKS */}
        <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto custom-scrollbar">
          {sidebarLinks.map((item) => (
            <NavLink
              to={item.path}
              key={item.name}
              end={item.path === "/seller"}
              onClick={() => setIsMobileMenuOpen(false)}
              className={({ isActive }) =>
                `group flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 relative overflow-hidden text-sm ${
                  isActive
                    ? "bg-white/12 text-white font-bold shadow-inner border border-white/10"
                    : "text-gray-300 hover:bg-white/6 hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <div className="absolute left-0 top-2 bottom-2 w-1 bg-[#42cbf5] rounded-r-full shadow-[0_0_12px_#42cbf5]" />
                  )}
                  <item.icon
                    size={18}
                    strokeWidth={isActive ? 2.4 : 2}
                    className={isActive ? 'text-[#42cbf5]' : 'text-gray-400 group-hover:text-white'}
                  />
                  <span className="truncate">{item.name}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* LOGOUT & PROFILE */}
        <div className="p-4 mt-auto border-t border-white/10 space-y-3">
          <div className="px-3.5 py-3 bg-white/8 rounded-2xl flex items-center gap-3 border border-white/10">
            <div className="w-9 h-9 rounded-full bg-[#42cbf5] text-black flex items-center justify-center font-black text-sm shrink-0">
              A
            </div>
            <div className="overflow-hidden min-w-0">
              <p className="text-sm font-bold text-white truncate">Administrator</p>
              <p className="text-[11px] text-[#42cbf5] truncate">Store Operations</p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="flex items-center justify-center gap-2.5 px-4 py-2.5 w-full rounded-xl text-red-300 hover:bg-red-500/15 hover:text-red-200 transition-all text-sm font-semibold cursor-pointer"
          >
            <LogOut size={17} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT WRAPPER */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden h-full">
        {/* TOP EXECUTIVE HEADER */}
        <header className="bg-white/95 backdrop-blur-xl border-b border-gray-200/80 px-4 sm:px-8 py-3.5 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-xl bg-gray-100 text-gray-800 cursor-pointer"
            >
              <Menu size={20} />
            </button>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 capitalize leading-tight">
                {activeTitle}
              </h2>
              <p className="text-xs text-gray-500 hidden sm:block">
                NR Fish Market • Store Management Suite
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-[#0f3d2e] border border-emerald-200 text-xs font-bold transition"
            >
              <span>Live Storefront</span>
              <ExternalLink size={13} />
            </Link>

            <button
              type="button"
              onClick={() => navigate('/seller/orders')}
              className="relative p-2.5 rounded-full bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 transition cursor-pointer"
              title="Orders Overview"
            >
              <Bell size={18} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-[#42cbf5] rounded-full" />
            </button>

            <div className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full border border-gray-200 bg-white shadow-xs">
              <div className="w-7 h-7 rounded-full bg-[#0f3d2e] text-white flex items-center justify-center text-xs font-bold">
                A
              </div>
              <span className="text-xs font-bold text-gray-800 hidden sm:block">Admin</span>
            </div>
          </div>
        </header>

        {/* SCROLLABLE CONTENT */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 custom-scrollbar">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default SellerLayout;
