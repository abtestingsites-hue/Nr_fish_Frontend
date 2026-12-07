import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import axios from "axios";

axios.defaults.withCredentials = true;
axios.defaults.baseURL = import.meta.env.VITE_BACKEND_URL;

export const USER_TOKEN_KEY = 'nr_user_token';
export const SELLER_TOKEN_KEY = 'nr_seller_token';
export const BILLING_TOKEN_KEY = 'nr_billing_token';

if (!axios.__nrAuthInterceptorAdded) {
  axios.__nrAuthInterceptorAdded = true;
  axios.interceptors.request.use((config) => {
    try {
      const userToken = localStorage.getItem(USER_TOKEN_KEY);
      const sellerToken = localStorage.getItem(SELLER_TOKEN_KEY);
      const billingToken = localStorage.getItem(BILLING_TOKEN_KEY);
      config.headers = config.headers || {};
      if (userToken && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${userToken}`;
      }
      if (sellerToken && !config.headers['x-seller-token']) {
        config.headers['x-seller-token'] = sellerToken;
      }
      if (billingToken && !config.headers['x-billing-token']) {
        config.headers['x-billing-token'] = billingToken;
      }
    } catch {
      // ignore storage errors
    }
    return config;
  });
}

export const AppContext = createContext();

export function AppContextProvider({ children }) {
  const currency = import.meta.env.VITE_CURRENCY;
  const [deliveryPincode, setDeliveryPincode] = useState('');
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isSeller, setIsSeller] = useState(false);
  const [sellerChecked, setSellerChecked] = useState(false);
  const [showUserLogin, setShowUserLogin] = useState(false);
  const [showPincodePopup, setShowPincodePopup] = useState(false);
  const [products, setProducts] = useState([]);
  const [allowedPincodes, setAllowedPincodes] = useState([]);
  const [cartItems, setCartItems] = useState({});
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem("wishlist");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [apiLoading, setApiLoading] = useState(false);
  const loadingCountRef = useRef(0);
  const [packEvents, setPackEvents] = useState([]);
  const [cartCatchTick, setCartCatchTick] = useState(0);

  const startLoading = () => {
    loadingCountRef.current += 1;
    setApiLoading(true);
  };
  const stopLoading = () => {
    loadingCountRef.current = Math.max(0, loadingCountRef.current - 1);
    if (loadingCountRef.current === 0) {
      setApiLoading(false);
    }
  };

  // Fetch seller status
  async function fetchSeller() {
    startLoading();
    try {
      const { data } = await axios.get('/api/seller/is-auth');
      setIsSeller(data.success);
    } catch {
      setIsSeller(false);
    } finally {
      setSellerChecked(true);
      stopLoading();
    }
  }

  // Fetch user auth and cart
  async function fetchUser() {
    startLoading();
    try {
      const { data } = await axios.get('/api/user/is-auth');
      if (data.success && data.user) {
        setUser(data.user);
        setCartItems(data.user.cart_items || {});
      } else {
        setUser(null);
        try { localStorage.removeItem(USER_TOKEN_KEY); } catch {}
      }
    } catch {
      setUser(null);
    } finally {
      stopLoading();
    }
  }

  const completeUserAuth = async (authResponse) => {
    if (authResponse?.token) {
      try {
        localStorage.setItem(USER_TOKEN_KEY, authResponse.token);
      } catch {}
    }
    if (authResponse?.user) {
      setUser(authResponse.user);
      if (authResponse.user.cart_items) {
        setCartItems(authResponse.user.cart_items);
      }
    }
    await fetchUser();
  };

  const clearUserAuth = () => {
    try {
      localStorage.removeItem(USER_TOKEN_KEY);
    } catch {}
    setUser(null);
    setCartItems({});
  };

  // Fetch all products
  const fetchProducts = async () => {
    startLoading();
    try {
      console.log("AppContext: Fetching all products...");
      const { data } = await axios.get('/api/product/list');
      if (data.success) {
        console.log(`AppContext: Fetched ${data.products.length} products.`);
        setProducts(data.products);
      } else {
        console.error("AppContext: Failed to fetch products:", data.message);
        toast.error(data.message);
      }
    } catch (error) {
      console.error("AppContext: Error fetching products:", error.message);
      toast.error(error.message);
    } finally {
      stopLoading();
    }
  };

  // Add product to cart (optionally accepting click event or { x, y } origin for flying bag animation)
  const addToCart = (itemId, source) => {
    if (!deliveryPincode) {
      setShowPincodePopup(true);
      toast('Please select your delivery pincode first');
      return;
    }
    let cartData = structuredClone(cartItems || {});
    cartData[itemId] = cartData[itemId] ? cartData[itemId] + 1 : 1;
    setCartItems(cartData);

    let origin = null;
    if (source?.currentTarget?.getBoundingClientRect) {
      const rect = source.currentTarget.getBoundingClientRect();
      origin = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    } else if (typeof source?.x === 'number' && typeof source?.y === 'number') {
      origin = { x: source.x, y: source.y };
    } else {
      origin = {
        x: typeof window !== 'undefined' ? window.innerWidth / 2 : 300,
        y: typeof window !== 'undefined' ? window.innerHeight * 0.55 : 300,
      };
    }

    const productInfo = products.find((p) => String(p.id) === String(itemId));
    setPackEvents((prev) => [
      ...prev.slice(-4),
      {
        id: Date.now() + Math.random(),
        productName: productInfo?.name || "Fresh Catch",
        qty: cartData[itemId],
        origin,
      },
    ]);
  };

  const clearPackEvent = (eventId) => {
    setPackEvents((prev) => prev.filter((evt) => evt.id !== eventId));
  };

  const triggerCartCatch = () => {
    setCartCatchTick((t) => t + 1);
  };

  // Update item quantity
  const updateCartItem = (itemId, quantity) => {
    let cartData = structuredClone(cartItems);
    cartData[itemId] = quantity;
    setCartItems(cartData);
    toast.success("Cart updated");
  };

  // Remove item from cart
  const removeFromCart = (itemId) => {
    let cartData = structuredClone(cartItems);
    if (cartData[itemId]) {
      cartData[itemId] -= 1;
      if (cartData[itemId] === 0) {
        delete cartData[itemId];
      }
    }
    toast.success("Item removed from cart");
    setCartItems(cartData);
  };

  function getCartCount() {
    return Object.values(cartItems).reduce((a, b) => a + b, 0);
  }

  function getCartAmount() {
    let total = 0;
    for (const item in cartItems) {
      const info = products.find((p) => p.id === item);
      if (info) total += info.offer_price * cartItems[item];
    }
    return Math.floor(total * 100) / 100;
  }

  const fetchAllowedPincodes = async () => {
    startLoading();
    try {
      const { data } = await axios.get('/api/address/zones');
      if (data.success) setAllowedPincodes(data.pincodes);
    } catch {
      toast.error("Failed to fetch delivery zones");
    } finally {
      stopLoading();
    }
  };

  useEffect(() => {
    fetchUser();
    fetchSeller();
    fetchProducts();
    fetchAllowedPincodes();
  }, []);

  useEffect(() => {
    async function updateCart() {
      try {
        const { data } = await axios.post('/api/cart/update', { cartItems });
        if (!data.success) toast.error(data.message);
      } catch (error) {
        toast.error(error.message);
      }
    }

    if (user) updateCart();
  }, [cartItems]);

  // Wishlist toggle & helpers
  const toggleWishlist = (productId) => {
    setWishlist((prevWishlist) => {
      let updated;
      if (prevWishlist.includes(productId)) {
        updated = prevWishlist.filter((id) => id !== productId);
        toast.success("Removed from wishlist");
      } else {
        updated = [...prevWishlist, productId];
        toast.success("Added to wishlist ❤️");
      }
      try {
        localStorage.setItem("wishlist", JSON.stringify(updated));
      } catch (e) {
        console.error("Failed to save wishlist:", e);
      }
      return updated;
    });
  };

  const isInWishlist = (productId) => wishlist.includes(productId);

  const clearWishlist = () => {
    setWishlist([]);
    localStorage.removeItem("wishlist");
    toast.success("Wishlist cleared");
  };

  const value = {
    navigate,
    user,
    setUser,
    isSeller,
    setIsSeller,
    showUserLogin,
    setShowUserLogin,
    showPincodePopup,
    setShowPincodePopup,
    products,
    currency,
    addToCart,
    updateCartItem,
    removeFromCart,
    cartItems,
    searchQuery,
    setSearchQuery,
    getCartAmount,
    getCartCount,
    axios,
    fetchProducts,
    fetchUser,
    completeUserAuth,
    clearUserAuth,
    setCartItems,
    allowedPincodes,
    setAllowedPincodes,
    deliveryPincode,
    setDeliveryPincode,
    sellerChecked,
    apiLoading,
    startLoading,
    stopLoading,
    wishlist,
    toggleWishlist,
    isInWishlist,
    clearWishlist,
    packEvents,
    clearPackEvent,
    cartCatchTick,
    triggerCartCatch
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  return useContext(AppContext);
}
