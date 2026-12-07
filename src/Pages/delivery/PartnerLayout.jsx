import React, { useEffect, useState, useRef, useCallback } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Truck, Package, Map as MapIcon, IndianRupee, User, LogOut,
  Bell, ChevronDown, LayoutDashboard
} from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { assets } from '../../assets/assets';
import { motion, AnimatePresence } from 'framer-motion';

const PartnerLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOnline, setIsOnline] = useState(() => {
    const saved = localStorage.getItem('partnerOnline');
    return saved === null ? true : saved === 'true';
  });
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef(null);

  const [partnerInfo, setPartnerInfo] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('partnerInfo') || '{}');
    } catch {
      return {};
    }
  });
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const refreshOrders = useCallback(async (silent = false) => {
    const token = localStorage.getItem('dToken');
    if (!token) return;
    if (!silent) setLoadingOrders(true);
    try {
      const { data } = await axios.get('/api/delivery/orders', {
        headers: { token },
      });
      if (data.success) {
        setOrders(data.orders || []);
      } else if (data.message?.toLowerCase().includes('authorized')) {
        localStorage.removeItem('dToken');
        localStorage.removeItem('partnerInfo');
        navigate('/delivery/login');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('dToken');
        localStorage.removeItem('partnerInfo');
        navigate('/delivery/login');
      }
    } finally {
      setLoadingOrders(false);
    }
  }, [navigate]);

  useEffect(() => {
    const token = localStorage.getItem('dToken');
    if (!token) {
      navigate('/delivery/login');
      return;
    }
    try {
      const parsed = JSON.parse(localStorage.getItem('partnerInfo') || '{}');
      setPartnerInfo(parsed);
    } catch {
      setPartnerInfo({});
    }
    refreshOrders();
    const timer = setInterval(() => refreshOrders(true), 20000);
    return () => clearInterval(timer);
  }, [navigate, refreshOrders]);

  // Broadcast live partner GPS coordinates to backend whenever On Duty for Admin live tracking
  useEffect(() => {
    const token = localStorage.getItem('dToken');
    if (!token || !isOnline || !navigator.geolocation) return;

    let lastSent = 0;
    const pushLocation = (pos) => {
      const now = Date.now();
      if (now - lastSent < 12000) return;
      lastSent = now;
      axios
        .post(
          '/api/delivery/location',
          { latitude: pos.coords.latitude, longitude: pos.coords.longitude },
          { headers: { token } }
        )
        .catch(() => {});
    };

    navigator.geolocation.getCurrentPosition(pushLocation, () => {});
    const watchId = navigator.geolocation.watchPosition(pushLocation, () => {}, {
      enableHighAccuracy: true,
      maximumAge: 10000,
    });
    return () => navigator.geolocation.clearWatch(watchId);
  }, [isOnline]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const logout = () => {
    localStorage.removeItem('dToken');
    localStorage.removeItem('partnerInfo');
    navigate('/delivery/login');
  };

  const toggleOnline = () => {
    const next = !isOnline;
    setIsOnline(next);
    localStorage.setItem('partnerOnline', String(next));
    if (next) {
      toast.success('You are now On Duty');
      refreshOrders(true);
    } else {
      toast('You are now Offline');
    }
  };

  const partnerName = partnerInfo?.name || 'Delivery Partner';
  const partnerCode = partnerInfo?.id ? String(partnerInfo.id).slice(0, 8).toUpperCase() : 'PARTNER';
  const activeCount = orders.filter((o) => o.delivery_status !== 'DELIVERED').length;

  const navItems = [
    { path: '/delivery/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/delivery/orders', icon: Package, label: 'Orders', badge: activeCount },
    { path: '/delivery/map', icon: MapIcon, label: 'Live Map' },
    { path: '/delivery/earnings', icon: IndianRupee, label: 'Earnings' },
    { path: '/delivery/profile', icon: User, label: 'Profile' },
  ];

  const pageTitle = (() => {
    const seg = location.pathname.split('/').pop();
    if (!seg || seg === 'delivery') return 'Dashboard';
    if (seg === 'map') return 'Live Route Map';
    return seg.replace('-', ' ');
  })();

  return (
    <div className="flex min-h-screen font-sans text-gray-900 bg-slate-50">
      {/* DESKTOP SIDEBAR - OCEAN EMERALD BRANDING */}
      <aside className="hidden md:flex flex-col w-64 bg-gradient-to-b from-[#071f17] via-[#0b2a20] to-[#06151c] fixed h-full z-40 text-white shadow-2xl border-r border-white/10">
        {/* Brand Logo Area */}
        <div className="p-6 pb-4">
          <div className="flex items-center gap-3 mb-6">
            <img
              src={assets.Logo}
              alt="NR Fish Market"
              className="w-12 h-10 object-contain bg-transparent shrink-0 [filter:drop-shadow(0_0_2px_rgba(255,255,255,0.95))_drop-shadow(0_0_6px_rgba(255,255,255,0.5))]"
            />
            <div className="min-w-0">
              <p className="brand-font text-[17px] text-white leading-tight">NR Fish Market</p>
              <span className="text-[10px] font-bold text-[#42cbf5] tracking-widest uppercase block mt-0.5">
                Partner Portal
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 space-y-1.5">
          {navItems.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path === '/delivery/dashboard' && location.pathname === '/delivery');
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`group flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all duration-200 relative overflow-hidden ${
                  isActive
                    ? 'bg-white/12 text-white font-bold shadow-inner border border-white/10'
                    : 'text-gray-300 hover:bg-white/6 hover:text-white'
                }`}
              >
                {isActive && (
                  <div className="absolute left-0 top-2 bottom-2 w-1 bg-[#42cbf5] rounded-r-full shadow-[0_0_12px_#42cbf5]" />
                )}
                <span className="flex items-center gap-3">
                  <Icon
                    size={19}
                    strokeWidth={isActive ? 2.4 : 2}
                    className={isActive ? 'text-[#42cbf5]' : 'text-gray-400 group-hover:text-white'}
                  />
                  <span className="text-sm">{item.label}</span>
                </span>
                {item.badge > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#42cbf5] text-black">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Profile & Logout */}
        <div className="p-4 mt-auto border-t border-white/10 space-y-3">
          <div className="px-3.5 py-3 bg-white/8 rounded-2xl flex items-center gap-3 border border-white/10">
            <div className="w-10 h-10 rounded-full bg-[#42cbf5] text-black font-black text-sm flex items-center justify-center shrink-0">
              {partnerName.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden min-w-0">
              <p className="text-sm font-bold text-white truncate">{partnerName}</p>
              <p className="text-[11px] text-[#42cbf5] font-medium truncate">
                {partnerInfo?.vehicle_no || `ID #${partnerCode}`}
              </p>
            </div>
          </div>

          <button
            onClick={logout}
            className="flex items-center justify-center gap-2.5 px-4 py-3 w-full rounded-xl text-red-300 hover:bg-red-500/15 hover:text-red-200 transition-all text-sm font-semibold cursor-pointer"
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 w-full md:pl-64 flex flex-col min-h-screen">
        {/* Top Bar (Desktop & Mobile) */}
        <header className="flex items-center justify-between px-4 sm:px-8 py-4 bg-white/95 backdrop-blur-xl sticky top-0 z-30 border-b border-gray-200/80">
          <div className="flex items-center gap-3">
            <img
              src={assets.Logo}
              alt="NR Fish Market"
              className="w-12 h-9 object-contain bg-transparent md:hidden"
            />
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 capitalize leading-tight">
                {pageTitle}
              </h1>
              <p className="text-xs font-medium text-gray-500">
                NR Fish Market • {activeCount} active {activeCount === 1 ? 'delivery' : 'deliveries'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            {/* Online / Offline Duty Switch */}
            <button
              type="button"
              onClick={toggleOnline}
              className={`flex items-center gap-2.5 px-3 py-1.5 rounded-full border cursor-pointer transition-all select-none ${
                isOnline
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 shadow-sm'
                  : 'bg-gray-100 border-gray-200 text-gray-600'
              }`}
            >
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'
                }`}
              />
              <span className="text-xs font-bold">{isOnline ? 'On Duty' : 'Offline'}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/delivery/orders')}
              className="relative p-2.5 rounded-full bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 transition-colors cursor-pointer"
              title="Assigned Orders"
            >
              <Bell size={18} />
              {activeCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-[#42cbf5] text-black rounded-full text-[10px] font-black flex items-center justify-center">
                  {activeCount}
                </span>
              )}
            </button>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setIsProfileOpen((v) => !v)}
                className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-[#0f3d2e] text-white flex items-center justify-center text-xs font-bold">
                  {partnerName.charAt(0).toUpperCase()}
                </div>
                <ChevronDown
                  size={14}
                  className={`text-gray-500 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`}
                />
              </button>

              <AnimatePresence>
                {isProfileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    className="absolute top-full right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50 text-gray-800"
                  >
                    <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                      <p className="text-sm font-bold truncate">{partnerName}</p>
                      <p className="text-xs text-gray-500 truncate">{partnerInfo?.mobile || 'Verified Partner'}</p>
                    </div>
                    <div className="py-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileOpen(false);
                          navigate('/delivery/profile');
                        }}
                        className="w-full text-left px-4 py-2.5 text-sm font-medium hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
                      >
                        <User size={16} className="text-[#0f3d2e]" /> My Profile
                      </button>
                      <button
                        type="button"
                        onClick={logout}
                        className="w-full text-left px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                      >
                        <LogOut size={16} /> Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-8 py-6 pb-24 md:pb-8">
          <Outlet
            context={{
              isOnline,
              setIsOnline,
              orders,
              loadingOrders,
              refreshOrders,
              partnerInfo,
            }}
          />
        </main>
      </div>

      {/* Bottom Navigation Bar (Mobile Only) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around py-2.5 bg-white border-t border-gray-200 shadow-[0_-6px_24px_rgba(0,0,0,0.06)]">
        {navItems.map((item) => {
          const isActive =
            location.pathname === item.path ||
            (item.path === '/delivery/dashboard' && location.pathname === '/delivery');
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl ${
                isActive ? 'text-[#0f3d2e]' : 'text-gray-400'
              }`}
            >
              <div className={`p-1.5 rounded-xl ${isActive ? 'bg-[#42cbf5]/20 text-[#0f3d2e]' : ''}`}>
                <Icon size={20} strokeWidth={isActive ? 2.4 : 2} />
              </div>
              <span className="text-[11px] font-bold">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};

export default PartnerLayout;
