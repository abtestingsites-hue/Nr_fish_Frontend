import React, { useState, useEffect, useRef } from 'react';
import { assets } from '../assets/assets';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAppContext } from '../Context/AppContext';
import toast from 'react-hot-toast';
import { MapPin, ShoppingCart, User, Menu, X, LogOut, Package, FileText, LayoutDashboard, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function Navbar() {
  const [popupVisible, setPopupVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false); // New state for profile
  const [pincode, setPincode] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const popupRef = useRef(null);
  const profileRef = useRef(null); // New ref for profile

  const {
    user, clearUserAuth, setShowUserLogin, getCartCount, axios,
    allowedPincodes, setDeliveryPincode, deliveryPincode, wishlist, cartCatchTick
  } = useAppContext();

  const navigate = useNavigate();
  const location = useLocation();

  const isHome = location.pathname === '/';

  // SCROLL DETECTION
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const validatePincode = () => {
    if (!pincode || pincode.length !== 6) {
      toast.error("Please enter a valid 6-digit pincode");
      return;
    }

    // Check if pincode is in allowed list
    if (allowedPincodes.includes(pincode)) {
      setDeliveryPincode(pincode);
      setPopupVisible(false);
      toast.success(`Delivery available in ${pincode}`);
      localStorage.setItem("deliveryPincode", pincode); // Persist
    } else {
      toast.error("Sorry, we do not deliver to this location yet.");
    }
  };

  const logout = async () => {
    try {
      const { data } = await axios.get('/api/user/logout');
      clearUserAuth();
      if (data.success) {
        toast.success(data.message);
        navigate('/');
      } else {
        toast.success('Logged Out');
        navigate('/');
      }
    } catch (error) {
      clearUserAuth();
      toast.error(error.message);
    }
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        setPopupVisible(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);

    // Refresh zones if empty and popup is visible (legacy logic preserved)
    if (popupVisible && allowedPincodes.length === 0) {
      axios.get('/api/address/zones')
        .then(({ data }) => {
          if (data.success) setAllowedPincodes(data.pincodes);
        })
        .catch(err => console.error("Failed to refresh zones", err));
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [popupVisible, allowedPincodes, isProfileOpen]);

  // STYLING LOGIC
  const isTransparent = isHome && !scrolled;

  const navClasses = `fixed top-0 left-0 w-full z-[100] transition-all duration-300 ${isTransparent
    ? "bg-transparent py-4"
    : "bg-white/95 backdrop-blur-md shadow-md py-2 border-b border-gray-100"
    }`;

  const textClasses = isTransparent
    ? "text-white hover:text-[#42cbf5]"
    : "text-[#0b0b0b] hover:text-[#42cbf5]";

  const iconClasses = isTransparent
    ? "text-white"
    : "text-[#0b0b0b]";

  // NO BACKGROUND CONTAINER FOR LOGO - Clean Look

  return (
    <>
      <header className={navClasses}>
        <div className="w-full max-w-[1360px] mx-auto px-3 sm:px-6 md:px-12 flex items-center justify-between h-[68px] sm:h-[80px] md:h-[88px] relative gap-2">

          {/* LEFT SECTION - Logo Image (Hero shows Logo only; subpages also show Brand Title) */}
          <div className="relative z-[60] flex items-center min-w-0">
            <NavLink to="/" onClick={() => setOpen(false)} className="flex items-center min-w-0">
              <motion.img
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                src={assets.Logo}
                alt="NR Seafood"
                className={`${isHome ? 'h-12 sm:h-[64px] md:h-[76px]' : 'h-11 sm:h-[58px] md:h-[70px]'} w-auto object-contain transition-all shrink-0 bg-transparent ${isTransparent ? '[filter:drop-shadow(0_0_2px_rgba(255,255,255,0.95))_drop-shadow(0_0_8px_rgba(255,255,255,0.55))]' : ''}`}
              />
              {!isHome && (
                <span className={`ml-2.5 sm:ml-4 md:ml-6 brand-font text-lg min-[375px]:text-xl sm:text-3xl md:text-[34px] font-normal whitespace-nowrap truncate drop-shadow-md transition-colors duration-300 ${isTransparent ? 'text-white' : 'text-[#0b0b0b]'}`}>
                  NR Fish Market
                </span>
              )}
            </NavLink>
          </div>

          {/* RIGHT SECTION - Symmetrically Aligned Navigation & Actions */}
          <div className="flex items-center gap-2 sm:gap-3 md:gap-4 z-[60] shrink-0">

            {/* 1. Products Link (Desktop/Tablet) */}
            <NavLink
              to="/products"
              className={({ isActive }) =>
                `hidden md:inline-flex text-lg md:text-xl font-bold transition-colors drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)] px-2 py-1 ${isActive ? 'text-[#42cbf5]' : ''} hover:text-[#42cbf5] ${textClasses}`
              }
            >
              Products
            </NavLink>

            {/* 2. Wishlist Icon (Desktop/Tablet - accessible in drawer on mobile) */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate('/wishlist')}
              title="My Wishlist"
              className={`hidden md:flex relative w-11 h-11 md:w-12 md:h-12 items-center justify-center rounded-full transition-transform group cursor-pointer ${isTransparent
                ? 'bg-white/10 text-white hover:bg-[#42cbf5] hover:text-black'
                : 'bg-gray-100 text-[#0b0b0b] hover:bg-[#42cbf5] hover:text-black'
                }`}
            >
              <Heart className={`w-5 h-5 transition-colors ${wishlist?.length > 0 ? 'fill-current text-[#42cbf5] group-hover:text-black' : ''}`} strokeWidth={2.2} />
              <AnimatePresence>
                {wishlist?.length > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-1 -right-1 bg-[#42cbf5] text-[#0b0b0b] text-[11px] font-extrabold min-w-[20px] h-[20px] flex items-center justify-center rounded-full shadow-md border-2 border-white"
                  >
                    {wishlist.length}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            {/* 3. Cart Icon */}
            <motion.button
              data-cart-target="true"
              key={`cart-btn-${cartCatchTick}`}
              initial={cartCatchTick > 0 ? { scale: 1 } : false}
              animate={cartCatchTick > 0 ? { scale: [1, 1.32, 0.9, 1.12, 1] } : { scale: 1 }}
              transition={{ duration: 0.42, ease: 'easeOut' }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate('/cart')}
              title="Shopping Cart"
              className={`relative w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-full transition-transform group cursor-pointer ${isTransparent
                ? 'bg-white/10 text-white hover:bg-[#42cbf5] hover:text-black'
                : 'bg-gray-100 text-[#0b0b0b] hover:bg-[#42cbf5] hover:text-black'
                }`}
            >
              {cartCatchTick > 0 && (
                <motion.span
                  key={`ripple-${cartCatchTick}`}
                  initial={{ scale: 0.8, opacity: 0.85 }}
                  animate={{ scale: 2.1, opacity: 0 }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                  className="absolute inset-0 rounded-full border-2 border-[#42cbf5] pointer-events-none"
                />
              )}
              <ShoppingCart className={`w-5 h-5 md:w-6 md:h-6 transition-colors`} strokeWidth={2.5} />
              <AnimatePresence>
                {getCartCount() > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-1 -right-1 bg-[#42cbf5] text-[#0b0b0b] text-[11px] font-extrabold min-w-[22px] h-[22px] flex items-center justify-center rounded-full shadow-md border-2 border-white"
                  >
                    {getCartCount()}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            {/* 4. User Profile with Delivery Location Directly Under Name (Desktop/Tablet) */}
            <div className="relative hidden md:block" ref={profileRef}>
              {user ? (
                <div className="flex items-center gap-3">
                  <motion.div
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center gap-2.5 cursor-pointer opacity-95 hover:opacity-100 transition-opacity select-none group"
                  >
                    <div className={`w-10 h-10 rounded-full border-2 p-0.5 transition-colors shadow-md flex items-center justify-center overflow-hidden bg-white ${isTransparent ? 'border-white/30' : 'border-gray-200'}`}>
                      <User className="w-5 h-5 text-gray-500" />
                    </div>

                    {/* User First Name + Inline Delivery Location directly under it */}
                    <div className="flex flex-col text-left leading-snug">
                      <span className={`text-base font-bold transition-colors drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)] ${isTransparent ? 'text-white' : 'text-[#0b0b0b]'}`}>
                        {user.name ? user.name.trim().split(' ')[0] : 'Account'}
                      </span>
                      {/* Delivery location directly under profile name - Click to change */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPopupVisible(true);
                        }}
                        className="flex items-center gap-1 text-xs font-semibold text-[#42cbf5] hover:underline cursor-pointer drop-shadow-sm text-left mt-0.5"
                        title="Click to change delivery location"
                      >
                        <MapPin size={13} className="shrink-0 stroke-[2.5]" />
                        <span className="truncate max-w-[110px] sm:max-w-[140px]">
                          {deliveryPincode ? `${deliveryPincode}` : 'Select Area'}
                        </span>
                      </button>
                    </div>
                  </motion.div>

                  {/* Dropdown Menu */}
                  <AnimatePresence>
                    {isProfileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-full right-0 mt-3 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-[100]"
                      >
                        <div className="bg-[#42cbf5]/10 p-4 border-b border-gray-100">
                          <p className="text-sm font-bold text-gray-900 truncate">{user.name}</p>
                          <p className="text-xs text-gray-500 truncate">{user.email}</p>
                          <div className="mt-2 pt-2 border-t border-[#42cbf5]/20 flex items-center justify-between text-xs text-gray-600">
                            <span className="font-medium">Delivery:</span>
                            <span className="font-bold text-[#0e3b34] bg-white px-2 py-0.5 rounded-full border border-gray-200">
                              {deliveryPincode || 'Not Set'}
                            </span>
                          </div>
                        </div>
                        <div className="py-2">
                          <button onClick={() => { navigate('/profile'); setIsProfileOpen(false); }} className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#0e3b34] font-medium transition-colors flex items-center gap-2 group cursor-pointer">
                            <User className="w-4 h-4 group-hover:text-[#42cbf5] transition-colors" />
                            My Profile
                          </button>
                          <button onClick={() => { navigate('/my-orders'); setIsProfileOpen(false); }} className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#0e3b34] font-medium transition-colors flex items-center gap-2 group cursor-pointer">
                            <Package className="w-4 h-4 group-hover:text-[#42cbf5] transition-colors" />
                            My Orders
                          </button>
                          <button onClick={() => { navigate('/wishlist'); setIsProfileOpen(false); }} className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#0e3b34] font-medium transition-colors flex items-center gap-2 group cursor-pointer">
                            <Heart className="w-4 h-4 group-hover:text-[#42cbf5] transition-colors" />
                            My Wishlist ({wishlist?.length || 0})
                          </button>
                          <button onClick={() => { setPopupVisible(true); setIsProfileOpen(false); }} className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#0e3b34] font-medium transition-colors flex items-center gap-2 group cursor-pointer">
                            <MapPin className="w-4 h-4 group-hover:text-[#42cbf5] transition-colors" />
                            Change Location
                          </button>

                          <div className="h-px bg-gray-100 my-1"></div>
                          <button onClick={logout} className="w-full text-left px-4 py-3 text-sm text-red-500 hover:bg-red-50 font-medium transition-colors flex items-center gap-2 group cursor-pointer">
                            <LogOut className="w-4 h-4 group-hover:text-red-600 transition-colors" />
                            Logout
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowUserLogin(true)}
                    className={`flex items-center gap-2 text-base font-bold transition-all border px-4 py-2 rounded-full cursor-pointer ${isTransparent
                      ? 'text-white border-white/40 hover:bg-white/10 hover:text-[#42cbf5] drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]'
                      : 'text-[#0e3b34] border-[#0e3b34] hover:bg-[#0e3b34] hover:text-white'
                      }`}
                  >
                    <User size={16} />
                    <span>Login</span>
                  </motion.button>
                  {/* Delivery Location pill for guest */}
                  <button
                    onClick={() => setPopupVisible(true)}
                    className={`hidden sm:flex items-center gap-1.5 text-sm font-semibold px-2.5 py-1.5 rounded-full transition-all cursor-pointer ${
                      isTransparent ? 'text-white hover:text-[#42cbf5] drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]' : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <MapPin size={13} className="text-[#42cbf5]" />
                    <span>{deliveryPincode || 'Select Location'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* MOBILE MENU TOGGLE */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              className={`md:hidden p-2 transition-colors ${textClasses}`}
              onClick={() => setOpen(!open)}
            >
              {open ? <X className="w-9 h-9 drop-shadow-md" /> : <Menu className="w-9 h-9 drop-shadow-md" />}
            </motion.button>
          </div>
        </div>
      </header>

      {/* SPACER for non-home pages */}
      {!isHome && <div className="h-[74px] sm:h-[90px] w-full bg-white"></div>}

      {/* MOBILE MENU OVERLAY */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="md:hidden fixed inset-0 bg-white/95 backdrop-blur-xl z-[90] pt-[100px] px-6 h-screen"
          >
            <div className="flex flex-col gap-6 text-[#0b0b0b]">
              <NavLink to="/products" className="text-2xl font-bold hover:text-[#0e3b34] flex items-center gap-3" onClick={() => setOpen(false)}>
                <Package className="text-[#42cbf5]" /> Shop Products
              </NavLink>
              <button onClick={() => { setPopupVisible(true); setOpen(false); }} className="text-left text-xl font-bold text-gray-600 flex items-center gap-3">
                <MapPin className="text-[#42cbf5]" /> Change Location
              </button>
              <button onClick={() => { navigate('/cart'); setOpen(false); }} className="text-left text-xl font-bold text-gray-600 flex items-center gap-3">
                <ShoppingCart className="text-[#42cbf5]" /> Cart ({getCartCount()})
              </button>
              <button onClick={() => { navigate('/wishlist'); setOpen(false); }} className="text-left text-xl font-bold text-gray-600 flex items-center gap-3">
                <Heart className="text-[#42cbf5]" /> Wishlist ({wishlist?.length || 0})
              </button>
              <div className="h-px bg-gray-200 my-2"></div>
              {user ? (
                <>
                  <button onClick={() => { navigate('/my-orders'); setOpen(false); }} className="text-left text-xl font-medium text-gray-800 flex items-center gap-3">
                    <Package className="text-[#42cbf5]" /> My Orders
                  </button>
                  <button onClick={logout} className="text-left text-xl font-medium text-red-600 flex items-center gap-3">
                    <LogOut className="text-red-500" /> Logout
                  </button>
                </>
              ) : (
                <button onClick={() => { setShowUserLogin(true); setOpen(false); }} className="w-full bg-[#0e3b34] text-white py-4 rounded-xl text-center font-bold text-lg shadow-lg flex items-center justify-center gap-2">
                  <User /> Login / Sign Up
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Location Popup */}
      <AnimatePresence>
        {popupVisible && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              ref={popupRef}
              className="bg-white p-8 rounded-2xl w-full max-w-sm shadow-2xl"
            >
              <h3 className="text-xl font-bold mb-2 text-[#0e3b34] flex items-center gap-2">
                <MapPin className="text-[#42cbf5]" /> Enter Pincode
              </h3>
              <input type="text" value={pincode} onChange={(e) => setPincode(e.target.value)} className="w-full border-2 border-gray-200 p-3 mb-4 rounded-xl focus:border-[#0e3b34] outline-none font-semibold text-lg text-center tracking-widest" placeholder="560001" maxLength={6} />
              <button onClick={validatePincode} className="w-full bg-[#0e3b34] hover:bg-[#092a25] text-white py-3.5 rounded-xl font-bold tracking-wide transition-colors shadow-lg">CHECK DELIVERY</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Navbar;
