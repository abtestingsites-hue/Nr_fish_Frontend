import React, { useEffect, useState } from 'react';
import { useAppContext } from '../Context/AppContext';
import { Link, useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FishSkeletonLoader } from '../Components/LoadingScreen';
import {
  Fish,
  Snowflake,
  ShieldCheck,
  Waves,
  Heart,
  ShoppingBag,
  Plus,
  Minus,
  Check,
  Star,
  Scale,
  ChefHat
} from 'lucide-react';

function ProductDetails() {
  const { products, currency, addToCart, removeFromCart, cartItems, getCartAmount, toggleWishlist, isInWishlist } = useAppContext();
  const navigate = useNavigate();
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [thumbnail, setThumbnail] = useState(null);
  const [loading, setLoading] = useState(true);

  // --- FETCH PRODUCT DETAILS ---
  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const { data } = await axios.get(`/api/product/${id}`);
        if (data.success) {
          setProduct(data.product);
          setThumbnail(data.product.image[0]);
        } else {
          toast.error(data.message);
          navigate('/products');
        }
      } catch (error) {
        console.error("Error fetching product details:", error);
        toast.error("Failed to load product");
        navigate('/products');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
    window.scrollTo(0, 0);
  }, [id, navigate]);

  // --- RELATED PRODUCTS LOGIC ---
  useEffect(() => {
    if (products.length > 0 && product) {
      // Ensure strict type comparison handling (id might be string vs number)
      let productsCopy = products.filter(
        (item) => item.category === product.category && String(item.id) !== String(product.id)
      );
      setRelatedProducts(productsCopy.slice(0, 5));
    }
  }, [products, product]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center py-20">
        <FishSkeletonLoader label="Loading product details..." />
      </div>
    );
  }

  if (!product) {
    return <div className="text-center py-20 text-lg">Product not found.</div>;
  }

  // --- CART CALCULATIONS ---
  const cartSubtotal = getCartAmount();
  const gstAmount = cartSubtotal * 0.05; // 5% GST
  const totalAmount = cartSubtotal + gstAmount;
  const isCartEmpty = Object.keys(cartItems).length === 0;

  return (
    <div className="relative z-20 min-h-screen bg-gray-50 py-8 pb-[350px]">
      {/* PDP CONTAINER - Golden Ratio Asymmetrical Split (62% / 38%) */}
      <div className="max-w-[1360px] mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-[1.618fr_1fr] gap-8 items-start">

        {/* ================= LEFT COLUMN (Product + Related) ================= */}
        <div className="flex flex-col gap-8">

          {/* PRODUCT DETAILS CARD */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-[0_10px_30px_rgba(0,0,0,0.06)] border border-gray-100">

            {/* BREADCRUMB */}
            <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
              <Link to="/" className="hover:text-primary">Home</Link> <span>›</span>
              <Link to="/products" className="hover:text-primary">Products</Link> <span>›</span>
              <span className="text-gray-800 font-medium">{product.name}</span>
            </div>

            {/* PRODUCT LAYOUT (Image + Info) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

              {/* IMAGES - Rule-of-Thirds focal alignment */}
              <div className="flex flex-col gap-4">
                <div className="w-full h-[320px] bg-gray-50 rounded-2xl overflow-hidden border border-gray-100">
                  <img src={thumbnail} alt={product.name} className="w-full h-full object-cover object-[50%_33%]" />
                </div>
                {/* Thumbnails */}
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {product.image.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setThumbnail(img)}
                      className={`min-w-[70px] h-[70px] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${thumbnail === img ? 'border-[#0f3d2e]' : 'border-transparent opacity-70 hover:opacity-100'}`}
                    >
                      <img src={img} className="w-full h-full object-cover object-[50%_33%]" />
                    </button>
                  ))}
                </div>
              </div>

              {/* INFO */}
              <div className="flex flex-col">
                <span className="inline-flex items-center gap-1.5 w-fit px-3 py-1 rounded-full bg-sky-50 text-[#0f3d2e] text-xs font-bold mb-2 border border-sky-200/70">
                  <Waves size={13} className="text-[#42cbf5]" />
                  {product.category} Fresh Catch
                </span>
                <h2 className="text-[26px] sm:text-[32px] lg:text-[42px] font-bold text-gray-900 mb-2 leading-tight">{product.name}</h2>
                <p className="text-gray-500 text-base mb-4 leading-relaxed">
                  {Array.isArray(product.description) ? product.description.join(' • ') : product.description}
                </p>

                {/* META */}
                <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-gray-600 mb-4 bg-gray-50 px-3.5 py-2.5 rounded-xl w-fit border border-gray-100">
                  {product.weight && (
                    <span className="flex items-center gap-1.5">
                      <Scale size={15} className="text-[#0f3d2e]" />
                      Net Weight: {product.weight}
                    </span>
                  )}
                  {product.weight && <span className="w-px h-4 bg-gray-300" />}
                  <div className="flex items-center gap-1.5">
                    <Star size={15} className="fill-[#facc15] text-[#facc15]" />
                    <span className="font-bold text-gray-900">4.5</span>
                    <span className="text-gray-400 font-normal">(128 reviews)</span>
                  </div>
                </div>

                {/* QUALITY TRUST PILLS */}
                <div className="grid grid-cols-3 gap-2 mb-5">
                  <div className="flex flex-col items-center text-center p-2 rounded-xl bg-emerald-50/70 border border-emerald-100">
                    <Snowflake size={16} className="text-[#0284c7] mb-1" />
                    <span className="text-[11px] font-bold text-[#0f3d2e]">Ice-Chilled</span>
                  </div>
                  <div className="flex flex-col items-center text-center p-2 rounded-xl bg-sky-50/70 border border-sky-100">
                    <ChefHat size={16} className="text-[#0f3d2e] mb-1" />
                    <span className="text-[11px] font-bold text-[#0f3d2e]">Cleaned Ready</span>
                  </div>
                  <div className="flex flex-col items-center text-center p-2 rounded-xl bg-emerald-50/70 border border-emerald-100">
                    <ShieldCheck size={16} className="text-emerald-700 mb-1" />
                    <span className="text-[11px] font-bold text-[#0f3d2e]">Zero Chemical</span>
                  </div>
                </div>

                {/* PRICE */}
                <div className="mb-6">
                  <span className="text-3xl font-bold text-gray-900">{currency}{product.offer_price}</span>
                  <span className="text-gray-400 text-lg line-through ml-3">{currency}{product.price}</span>
                </div>

                {/* ACTIONS - Quantity & Add */}
                <div className="mt-auto flex items-center gap-3">
                  <button
                    onClick={() => toggleWishlist?.(product.id)}
                    aria-label="Toggle Wishlist"
                    className={`h-[52px] px-4 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                      isInWishlist?.(product.id)
                        ? 'bg-[#42cbf5] border-[#42cbf5] text-black shadow-md'
                        : 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-700'
                    }`}
                  >
                    <Heart size={20} className={isInWishlist?.(product.id) ? 'fill-current' : ''} />
                  </button>

                  <div className="flex-1">
                    {!cartItems[product.id] ? (
                      <button
                        onClick={(e) => addToCart(product.id, e)}
                        className="w-full bg-[#42cbf5] hover:bg-[#1dc1f2] text-gray-900 font-bold py-3.5 rounded-xl transition-all shadow-md shadow-blue-100 hover:shadow-lg active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <ShoppingBag size={18} className="text-gray-900" />
                        Add to Cart · {currency}{product.offer_price}
                      </button>
                    ) : (
                      <div className="flex items-center gap-4">
                        <div className="flex-1 flex items-center justify-between bg-gray-100 rounded-xl p-1 border border-gray-200">
                          <button onClick={() => removeFromCart(product.id)} className="w-10 h-10 bg-white shadow-sm rounded-lg flex items-center justify-center hover:bg-gray-50 active:scale-95 transition cursor-pointer">
                            <Minus size={16} />
                          </button>
                          <span className="font-bold text-lg text-gray-900">{cartItems[product.id]}</span>
                          <button onClick={(e) => addToCart(product.id, e)} className="w-10 h-10 bg-white shadow-sm rounded-lg flex items-center justify-center hover:bg-gray-50 active:scale-95 transition cursor-pointer">
                            <Plus size={16} />
                          </button>
                        </div>
                        <div className="text-sm text-[#0f3d2e] font-bold bg-sky-50 border border-[#42cbf5]/40 px-4 py-3 rounded-xl flex items-center gap-1.5">
                          <Check size={16} className="text-emerald-600" />
                          In Bag
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RELATED PRODUCTS - Rule-of-Thirds 3-column desktop grid */}
          <div className="bg-white rounded-3xl p-6 shadow-[0_10px_30px_rgba(0,0,0,0.06)] border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-[22px] sm:text-[26px] font-bold text-gray-800 flex items-center gap-2">
                <Fish size={22} className="text-[#42cbf5]" />
                Related Fresh Catches
              </h3>
              <Link to="/products" className="text-sm font-semibold text-[#0f3d2e] hover:underline">View all</Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {relatedProducts.map((p) => (
                <div key={p.id} onClick={() => { navigate(`/products/${p.category}/${p.id}`); scrollTo(0, 0) }} className="group cursor-pointer">
                  <div className="bg-gray-100 rounded-2xl overflow-hidden mb-2 h-[150px]">
                    <img src={p.image[0]} className="w-full h-full object-cover object-[50%_33%] group-hover:scale-110 transition-transform duration-500" />
                  </div>
                  <h4 className="font-semibold text-gray-800 text-sm truncate">{p.name}</h4>
                  <p className="text-gray-500 text-xs">{currency}{p.offer_price}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* ================= RIGHT COLUMN (Sticky Cart / My Order) ================= */}
        <div className="hidden lg:block">
          <div className="sticky top-[100px] bg-white rounded-3xl p-6 shadow-[0_12px_36px_rgba(0,0,0,0.06)] border border-gray-100">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-sky-50 text-[#0f3d2e] flex items-center justify-center font-bold">
                  <ShoppingBag size={17} className="text-[#42cbf5]" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 tracking-tight">My Basket</h3>
              </div>
              {!isCartEmpty && (
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                  {itemsInCart(cartItems, products).reduce((acc, curr) => acc + curr.qty, 0)} items
                </span>
              )}
            </div>

            {/* Cart Items List */}
            <div className="max-h-[300px] overflow-y-auto pr-1 space-y-3.5 mb-5 custom-scrollbar">
              {itemsInCart(cartItems, products).map((item) => (
                <div key={item.id} className="flex gap-3 items-center p-2.5 rounded-xl bg-gray-50/80 border border-gray-100 hover:bg-gray-50 transition">
                  <div className="w-13 h-13 rounded-lg bg-white p-1 border border-gray-100 overflow-hidden flex-shrink-0">
                    <img src={item.image[0]} className="w-full h-full object-cover rounded" alt={item.name} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-800 truncate">{item.name}</p>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-gray-500 font-medium">{item.qty} × {currency}{item.offer_price}</span>
                      <span className="text-sm font-bold text-[#0f3d2e]">{currency}{item.qty * item.offer_price}</span>
                    </div>
                  </div>
                </div>
              ))}
              
              {isCartEmpty && (
                <div className="text-center py-10 px-4">
                  <div className="w-12 h-12 rounded-full bg-gray-50 text-gray-400 mx-auto flex items-center justify-center mb-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                  </div>
                  <p className="text-sm font-semibold text-gray-600">Your cart is empty</p>
                  <p className="text-xs text-gray-400 mt-1">Add items to view order summary</p>
                </div>
              )}
            </div>

            {/* Bill Details */}
            {!isCartEmpty && (
              <div className="space-y-3 pt-4 border-t border-gray-100">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-800">{currency}{cartSubtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>GST (5%)</span>
                  <span className="font-semibold text-gray-800">{currency}{gstAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-gray-900 pt-3 border-t border-dashed border-gray-200">
                  <span>Total Amount</span>
                  <span className="text-lg text-[#0f3d2e]">{currency}{totalAmount.toFixed(2)}</span>
                </div>

                <button
                  onClick={() => navigate('/place-order')}
                  className="w-full mt-4 bg-[#42cbf5] hover:bg-[#1dc1f2] text-gray-900 font-bold py-3.5 rounded-xl transition-all shadow-md shadow-blue-100 hover:shadow-lg active:scale-95 flex items-center justify-center gap-2"
                >
                  Confirm Order
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

// Helper to map cartItems to product objects
function itemsInCart(cartItems, products) {
  const items = [];
  for (const id in cartItems) {
    if (cartItems[id] > 0) {
      const product = products.find(p => p.id === id);
      if (product) {
        items.push({ ...product, qty: cartItems[id] });
      }
    }
  }
  return items;
}

export default ProductDetails;
