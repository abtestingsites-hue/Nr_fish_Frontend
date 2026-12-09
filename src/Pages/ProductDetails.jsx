import React, { useEffect, useState } from 'react';
import { useAppContext } from '../Context/AppContext';
import { Link, useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FishSkeletonLoader } from '../Components/LoadingScreen';
import WeightInfoModal from '../Components/WeightInfoModal';
import {
  buildProductCutOptions,
  formatGrams,
  getSavedCutsMap,
  getWeightAndFishSummary,
  saveSelectedCutForProduct,
} from '../utils/productCutUtils';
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
  ChefHat,
  Info,
  AlertTriangle,
  Clock,
  ThermometerSnowflake,
  Building2,
} from 'lucide-react';

function ProductDetails() {
  const {
    products,
    currency,
    addToCart,
    updateCartItem,
    removeFromCart,
    cartItems,
    getCartAmount,
    toggleWishlist,
    isInWishlist,
  } = useAppContext();
  const navigate = useNavigate();
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [thumbnail, setThumbnail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCut, setSelectedCut] = useState('');
  const [cutQuantities, setCutQuantities] = useState({});
  const [weightModalState, setWeightModalState] = useState({
    isOpen: false,
    product: null,
    qty: 1,
    cutName: '',
  });

  // --- FETCH PRODUCT DETAILS ---
  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const { data } = await axios.get(`/api/product/${id}`);
        if (data.success) {
          const loaded = data.product;
          setProduct(loaded);
          setThumbnail(loaded.image?.[0]);

          const builtCuts = buildProductCutOptions(loaded);
          const savedMap = getSavedCutsMap();
          const savedCut = savedMap[loaded.id];
          const defaultCut =
            savedCut && builtCuts.some((c) => c.name === savedCut)
              ? savedCut
              : builtCuts[0]?.name || 'Whole Cleaned';

          setSelectedCut(defaultCut);

          const initialQtys = {};
          const existingQty = cartItems[loaded.id] || 1;
          builtCuts.forEach((c) => {
            initialQtys[c.name] = c.name === defaultCut ? existingQty : 1;
          });
          setCutQuantities(initialQtys);
        } else {
          toast.error(data.message);
          navigate('/products');
        }
      } catch (error) {
        console.error('Error fetching product details:', error);
        toast.error('Failed to load product');
        navigate('/products');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
    window.scrollTo(0, 0);
  }, [id, navigate]);

  // Keep active cut row synced when cartItems change externally
  useEffect(() => {
    if (!product || !selectedCut) return;
    const activeCartQty = cartItems[product.id];
    if (activeCartQty > 0) {
      setCutQuantities((prev) => ({
        ...prev,
        [selectedCut]: activeCartQty,
      }));
    }
  }, [cartItems, product?.id, selectedCut]);

  // --- RELATED PRODUCTS LOGIC ---
  useEffect(() => {
    if (products.length > 0 && product) {
      const productsCopy = products.filter(
        (item) => item.category === product.category && String(item.id) !== String(product.id)
      );
      setRelatedProducts(productsCopy.slice(0, 4));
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

  const cutOptions = buildProductCutOptions(product);
  const currentInCartQty = cartItems[product.id] || 0;
  const activePreviewQty =
    cutQuantities[selectedCut] ?? (currentInCartQty > 0 ? currentInCartQty : 1);
  const activeSummary = getWeightAndFishSummary(product, activePreviewQty);
  const savedCutsMap = getSavedCutsMap();
  const baseNetLabel = product.weight || formatGrams(activeSummary.baseGrams);

  const openWeightModal = (targetProduct, qtyVal, cutLabel) => {
    setWeightModalState({
      isOpen: true,
      product: targetProduct,
      qty: qtyVal,
      cutName: cutLabel || '',
    });
  };

  const handleAdjustCutQty = (cutName, delta) => {
    const currentVal = cutQuantities[cutName] ?? 1;
    const nextVal = Math.max(1, currentVal + delta);

    setSelectedCut(cutName);
    saveSelectedCutForProduct(product.id, cutName);
    setCutQuantities((prev) => ({
      ...prev,
      [cutName]: nextVal,
    }));

    if (currentInCartQty > 0) {
      updateCartItem(product.id, nextVal);
    }
  };

  const handleAddCutToCart = (cutName, e) => {
    const qtyToAdd = cutQuantities[cutName] ?? 1;
    setSelectedCut(cutName);
    saveSelectedCutForProduct(product.id, cutName);

    if (qtyToAdd === 1 && !currentInCartQty) {
      addToCart(product.id, e);
    } else {
      updateCartItem(product.id, qtyToAdd);
    }
    toast.success(`${product.name} (${cutName}) · ${qtyToAdd} pack added`);
  };

  // --- CART CALCULATIONS ---
  const cartSubtotal = getCartAmount();
  const gstAmount = cartSubtotal * 0.05;
  const totalAmount = cartSubtotal + gstAmount;
  const isCartEmpty = Object.keys(cartItems).length === 0;
  const basketList = itemsInCart(cartItems, products);

  return (
    <div className="relative z-20 min-h-screen bg-gray-50 py-4 sm:py-8 pb-20 sm:pb-[180px] font-['Outfit',sans-serif]">
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8">
        {/* BREADCRUMB */}
        <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-400 mb-4">
          <Link to="/" className="hover:text-primary">Home</Link> <span>›</span>
          <Link to="/products" className="hover:text-primary">Products</Link> <span>›</span>
          <span className="text-gray-800 font-medium">{product.name}</span>
        </div>

        {/* FRESHTOSHOP EXACT 3-ZONE LAYOUT: Left Whole Product + Metadata | Center Cut Options Top-Right | Right Sticky Basket */}
        <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] xl:grid-cols-[310px_1fr_290px] gap-6 items-start">

          {/* ================= LEFT COLUMN: WHOLE IMAGE, PRICING, DESCRIPTION & METADATA ================= */}
          <aside className="bg-white rounded-3xl p-5 shadow-[0_8px_24px_rgba(0,0,0,0.05)] border border-gray-100 flex flex-col gap-4">
            {/* Main Whole Catch Image */}
            <div className="relative w-full h-[235px] bg-gray-50 rounded-2xl overflow-hidden border border-gray-100">
              <img
                src={thumbnail}
                alt={product.name}
                className="w-full h-full object-cover object-[50%_33%]"
              />
              <button
                type="button"
                onClick={() => toggleWishlist?.(product.id)}
                aria-label="Toggle Wishlist"
                className={`absolute top-3 right-3 w-9 h-9 rounded-full border flex items-center justify-center transition-all cursor-pointer shadow-xs ${isInWishlist?.(product.id)
                  ? 'bg-[#42cbf5] border-[#42cbf5] text-black'
                  : 'bg-white/95 hover:bg-white border-gray-200 text-gray-700'
                  }`}
              >
                <Heart size={16} className={isInWishlist?.(product.id) ? 'fill-current' : ''} />
              </button>
              <span
                title="Fresh Non-Veg Catch"
                className="absolute bottom-2.5 left-2.5 w-6 h-6 rounded bg-white/95 border border-amber-700 flex items-center justify-center shadow-xs"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-amber-700" />
              </span>
            </div>

            {/* Thumbnail Strip */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {product.image.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setThumbnail(img)}
                  className={`min-w-[54px] h-[54px] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${thumbnail === img
                    ? 'border-[#0f3d2e]'
                    : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover object-[50%_33%]" />
                </button>
              ))}
            </div>

            {/* Whole Price Block matching FreshToHome left column */}
            <div className="border-t border-gray-100 pt-3.5 space-y-1">
              <p className="text-sm font-bold text-gray-900">Whole</p>
              <div className="flex items-baseline gap-2">
                {product.price > product.offer_price && (
                  <span className="text-sm text-gray-400 line-through">
                    {currency}{Number(product.price).toFixed(2)}
                  </span>
                )}
                <span className="text-2xl font-extrabold text-gray-900">
                  {currency}{Number(product.offer_price).toFixed(2)}
                </span>
                <span className="text-xs font-semibold text-gray-500">/{baseNetLabel}</span>
              </div>
              <div className="text-xs text-gray-500 space-y-0.5 pt-1">
                <p>MRP: {currency}{Number(product.price).toFixed(2)}/{baseNetLabel}</p>
                {activeSummary.pricePerGram && (
                  <p>USP: {currency}{activeSummary.pricePerGram}/g</p>
                )}
                <p>Sale price: {currency}{Number(product.offer_price).toFixed(2)}/{baseNetLabel}</p>
              </div>
            </div>

            {/* Description */}
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-3">
              {Array.isArray(product.description)
                ? product.description.join(' • ')
                : product.description}
            </p>

            {/* FreshToHome Storage & Marketed By Metadata */}
            <div className="border-t border-gray-100 pt-3 space-y-2.5 text-xs">
              <div>
                <p className="font-bold text-gray-900">Product Type</p>
                <p className="text-gray-600 mt-0.5 flex items-center gap-1">
                  <Fish size={12} className="text-[#0284c7]" />
                  {product.category}
                </p>
              </div>
              <div>
                <p className="font-bold text-gray-900">Shelf Life</p>
                <p className="text-gray-600 mt-0.5 flex items-center gap-1">
                  <Clock size={12} className="text-[#0f3d2e]" />
                  3 days from date of packing
                </p>
              </div>
              <div>
                <p className="font-bold text-gray-900">Storage Instructions</p>
                <p className="text-gray-600 mt-0.5 leading-relaxed flex items-start gap-1">
                  <ThermometerSnowflake size={12} className="text-[#0284c7] mt-0.5 shrink-0" />
                  Store under refrigeration at 4°C or below, in hygienic conditions
                </p>
              </div>
              <div>
                <p className="font-bold text-gray-900">Marketed By</p>
                <p className="text-gray-500 mt-0.5 leading-relaxed flex items-start gap-1">
                  <Building2 size={12} className="text-[#0f3d2e] mt-0.5 shrink-0" />
                  NR Fish Market Foods Pvt. Ltd., Coastal Cold-Chain Hub, Fresh Catch Division
                </p>
                <span className="inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#0f3d2e] border border-emerald-200 font-bold text-[10px]">
                  <ShieldCheck size={12} />
                  FSSAI Hygienic Cold-Chain Verified
                </span>
              </div>
            </div>
          </aside>

          {/* ================= CENTER COLUMN: TITLE + FRESHTOSHOP CUT CARDS IMMEDIATELY NEXT TO PHOTO ================= */}
          <main className="flex flex-col gap-6 min-w-0">
            <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-[0_8px_24px_rgba(0,0,0,0.05)] border border-gray-100">
              {/* Top Product Title & Portion Summary Row */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-gray-100">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-50 text-[#0f3d2e] text-[11px] font-bold border border-sky-200/70">
                      <Waves size={12} className="text-[#42cbf5]" />
                      {product.category}
                    </span>
                    {activeSummary.perKgDisplay && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#0f3d2e] text-[11px] font-bold border border-emerald-200">
                        <Scale size={11} />
                        {activeSummary.perKgDisplay}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs text-gray-600 font-semibold">
                      <Star size={13} className="fill-[#facc15] text-[#facc15]" />
                      4.5
                    </span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">
                    {product.name}{' '}
                    <span className="text-base sm:text-lg font-semibold text-gray-500">
                      ({activeSummary.grossSingleLabel} gross / {baseNetLabel} net)
                    </span>
                  </h1>
                </div>

                <button
                  type="button"
                  onClick={() => openWeightModal(product, activePreviewQty, selectedCut)}
                  aria-label="Open product quantity and weight information"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sky-50 hover:bg-sky-100 text-[#0284c7] text-xs font-bold border border-sky-200 transition-colors cursor-pointer shrink-0"
                >
                  <Info size={14} />
                  Weight Info
                </button>
              </div>

              {/* Dynamic Fish Coverage & Over-Weight Banner */}
              <div
                className={`mt-4 rounded-2xl p-3.5 border transition-colors ${activePreviewQty > 1
                  ? 'bg-amber-50/90 border-amber-300/90'
                  : 'bg-emerald-50/70 border-emerald-200/80'
                  }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-start gap-2">
                    {activePreviewQty > 1 ? (
                      <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                    ) : (
                      <Fish size={16} className="text-[#0f3d2e] shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-gray-900">
                        {activePreviewQty} {activePreviewQty === 1 ? 'Pack' : 'Packs'} ({activeSummary.orderedLabel}) ≈{' '}
                        {activeSummary.portionHeadline}
                        {activePreviewQty > 1 ? ' • Over-Weight Likely' : ''}
                      </p>
                      <p className="text-[11px] sm:text-xs text-gray-700 mt-0.5">
                        {activePreviewQty > 1
                          ? `Keeping whole fish portions intact may settle packed weight at ${activeSummary.overWeightRange}.`
                          : `${activeSummary.portionSubtext} • Min. Wastage: ${activeSummary.wastageDisplay}`}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* FRESHTOSHOP CUT OPTIONS LIST — RIGHT AT TOP */}
              <div className="mt-5 divide-y divide-gray-100">
                {cutOptions.map((cut) => {
                  const isSelected = selectedCut === cut.name;
                  const rowQty = cutQuantities[cut.name] ?? 1;
                  const rowSummary = getWeightAndFishSummary(product, rowQty);
                  const isThisCutInBasket = currentInCartQty > 0 && isSelected;
                  const rowFinalPrice = rowQty * Number(product.offer_price || 0);

                  return (
                    <div
                      key={cut.name}
                      onClick={() => {
                        setSelectedCut(cut.name);
                        saveSelectedCutForProduct(product.id, cut.name);
                      }}
                      className={`py-5 first:pt-2 last:pb-2 flex flex-col sm:flex-row gap-4 sm:gap-5 rounded-2xl px-3 transition-all cursor-pointer ${isSelected ? 'bg-emerald-50/35 ring-1 ring-[#0f3d2e]/30' : 'hover:bg-gray-50/70'
                        }`}
                    >
                      {/* Cut Thumbnail (Admin-Uploaded Cut Photo or Fallback) */}
                      <div className="relative w-full sm:w-44 h-36 sm:h-28 rounded-xl overflow-hidden bg-gray-100 shrink-0 border border-gray-200/80">
                        {cut.image ? (
                          <img
                            src={cut.image}
                            alt={`${product.name} - ${cut.name}`}
                            className="w-full h-full object-cover object-[50%_33%]"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <Fish size={28} />
                          </div>
                        )}
                        <span
                          title="Fresh Seafood Cut"
                          className="absolute bottom-2 left-2 w-5 h-5 rounded bg-white/95 border border-amber-700 flex items-center justify-center shadow-xs"
                        >
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-700" />
                        </span>
                      </div>

                      {/* Cut Info + Stepper + Add to Cart */}
                      <div className="flex-1 flex flex-col justify-between gap-2.5">
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="text-base sm:text-lg font-bold text-gray-900">
                              {cut.name} [{cut.netLabel} pack]
                            </h2>
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-50 text-[#0284c7] border border-sky-200">
                              {cut.badge}
                            </span>
                          </div>

                          <p className="text-xs text-gray-500 mt-1">
                            Gross Weight: <strong className="text-gray-700">{cut.grossLabel}</strong> | Net Weight:{' '}
                            <strong className="text-gray-700">{cut.netLabel}</strong> | Min. Wastage:{' '}
                            <strong className="text-amber-700">{cut.wastageLabel}</strong>
                          </p>

                          <p className="text-xs text-gray-600 mt-1">{cut.detail}</p>

                          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-50 text-[#0f3d2e] font-semibold border border-emerald-200/80">
                              <Fish size={12} />
                              {rowQty} {rowQty === 1 ? 'pack' : 'packs'} ({rowSummary.orderedLabel}) ≈ {rowSummary.fishCoveredDisplay}
                            </span>
                            {rowQty > 1 && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-50 text-amber-800 font-semibold border border-amber-200">
                                <AlertTriangle size={11} />
                                May over-weigh ({rowSummary.overWeightRange})
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openWeightModal(product, rowQty, cut.name);
                              }}
                              aria-label={`Weight info for ${cut.name}`}
                              className="inline-flex items-center gap-1 text-[#0284c7] hover:underline font-bold cursor-pointer"
                            >
                              <Info size={12} />
                              Info
                            </button>
                          </div>
                        </div>

                        {/* FreshToHome [-] 1 [+] pack + Add to Cart + Final price */}
                        <div
                          className="flex flex-wrap items-center justify-between gap-3 pt-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex flex-wrap items-center gap-2.5">
                            <div className="inline-flex items-center border border-gray-300 rounded-lg bg-white overflow-hidden">
                              <button
                                type="button"
                                onClick={() => handleAdjustCutQty(cut.name, -1)}
                                aria-label={`Decrease ${cut.name} quantity`}
                                className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 text-gray-700 font-bold cursor-pointer"
                              >
                                <Minus size={13} />
                              </button>
                              <span className="w-9 text-center text-sm font-bold text-gray-900">
                                {rowQty}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleAdjustCutQty(cut.name, 1)}
                                aria-label={`Increase ${cut.name} quantity`}
                                className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 text-gray-700 font-bold cursor-pointer"
                              >
                                <Plus size={13} />
                              </button>
                            </div>
                            <span className="text-xs font-semibold text-gray-500">pack</span>

                            <button
                              type="button"
                              onClick={(e) => handleAddCutToCart(cut.name, e)}
                              className={`px-5 py-2 rounded-lg text-sm font-bold transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer shadow-xs ${isThisCutInBasket
                                ? 'bg-[#0f3d2e] hover:bg-[#13523e] text-white'
                                : 'bg-[#42cbf5] hover:bg-[#1dc1f2] text-gray-900'
                                }`}
                            >
                              {isThisCutInBasket ? (
                                <>
                                  <Check size={14} />
                                  In Cart · Update
                                </>
                              ) : (
                                <>
                                  <ShoppingBag size={14} />
                                  Add to Cart
                                </>
                              )}
                            </button>
                          </div>

                          <p className="text-sm font-extrabold text-gray-900">
                            Final price: {currency}{rowFinalPrice.toFixed(0)}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Quality Trust Row */}
              <div className="grid grid-cols-3 gap-2.5 mt-6 pt-4 border-t border-gray-100">
                <div className="flex items-center justify-center gap-1.5 p-2 rounded-xl bg-emerald-50/70 border border-emerald-100">
                  <Snowflake size={14} className="text-[#0284c7]" />
                  <span className="text-[11px] font-bold text-[#0f3d2e]">Ice-Chilled</span>
                </div>
                <div className="flex items-center justify-center gap-1.5 p-2 rounded-xl bg-sky-50/70 border border-sky-100">
                  <ChefHat size={14} className="text-[#0f3d2e]" />
                  <span className="text-[11px] font-bold text-[#0f3d2e]">Custom Cut Fresh</span>
                </div>
                <div className="flex items-center justify-center gap-1.5 p-2 rounded-xl bg-emerald-50/70 border border-emerald-100">
                  <ShieldCheck size={14} className="text-emerald-700" />
                  <span className="text-[11px] font-bold text-[#0f3d2e]">Zero Chemical</span>
                </div>
              </div>
            </div>

            {/* RELATED PRODUCTS */}
            <div className="bg-white rounded-3xl p-6 shadow-[0_8px_24px_rgba(0,0,0,0.05)] border border-gray-100">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <Fish size={20} className="text-[#42cbf5]" />
                  Related Fresh Catches
                </h3>
                <Link to="/products" className="text-sm font-semibold text-[#0f3d2e] hover:underline">
                  View all
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {relatedProducts.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => {
                      navigate(`/products/${p.category}/${p.id}`);
                      scrollTo(0, 0);
                    }}
                    className="group cursor-pointer"
                  >
                    <div className="bg-gray-100 rounded-2xl overflow-hidden mb-2 h-[140px]">
                      <img
                        src={p.image[0]}
                        alt={p.name}
                        className="w-full h-full object-cover object-[50%_33%] group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>
                    <h4 className="font-semibold text-gray-800 text-sm truncate">{p.name}</h4>
                    <p className="text-gray-500 text-xs">{currency}{p.offer_price}</p>
                  </div>
                ))}
              </div>
            </div>
          </main>

          {/* ================= RIGHT COLUMN: STICKY MY BASKET (XL right sidebar, bottom on smaller desktop) ================= */}
          <aside className="lg:col-span-2 xl:col-span-1">
            <div className="xl:sticky xl:top-[100px] bg-white rounded-3xl p-5 shadow-[0_8px_24px_rgba(0,0,0,0.05)] border border-gray-100">
              <div className="flex items-center justify-between pb-3.5 border-b border-gray-100 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-sky-50 text-[#0f3d2e] flex items-center justify-center">
                    <ShoppingBag size={16} className="text-[#42cbf5]" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900">My Basket</h3>
                </div>
                {!isCartEmpty && (
                  <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">
                    {basketList.reduce((acc, curr) => acc + curr.qty, 0)} items
                  </span>
                )}
              </div>

              <div className="max-h-[320px] overflow-y-auto pr-1 space-y-3 mb-4 custom-scrollbar">
                {basketList.map((item) => {
                  const itemSummary = getWeightAndFishSummary(item, item.qty);
                  const itemCut = savedCutsMap[item.id];
                  return (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-xl bg-gray-50/80 border border-gray-100 space-y-2"
                    >
                      <div className="flex gap-2.5 items-center">
                        <div className="w-11 h-11 rounded-lg bg-white p-0.5 border border-gray-100 overflow-hidden shrink-0">
                          <img src={item.image[0]} className="w-full h-full object-cover rounded" alt={item.name} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-gray-800 truncate">{item.name}</p>
                          {itemCut && (
                            <span className="inline-block text-[10px] font-bold text-[#0f3d2e] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full mt-0.5">
                              Cut: {itemCut}
                            </span>
                          )}
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-[11px] text-gray-500 font-medium">
                              {item.qty} × {currency}{item.offer_price}
                            </span>
                            <span className="text-xs font-bold text-[#0f3d2e]">
                              {currency}{(item.qty * item.offer_price).toFixed(0)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-[11px] bg-white px-2 py-1 rounded-lg border border-gray-200/70">
                        <span className="text-gray-600 truncate">
                          {itemSummary.orderedLabel} • ≈ {itemSummary.fishCoveredDisplay}
                        </span>
                        <button
                          type="button"
                          onClick={() => openWeightModal(item, item.qty, itemCut)}
                          aria-label={`View weight info for ${item.name}`}
                          className="text-[#0284c7] hover:underline font-bold flex items-center gap-0.5 shrink-0 cursor-pointer"
                        >
                          <Info size={11} />
                          Info
                        </button>
                      </div>

                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="w-6 h-6 rounded-md bg-white border border-gray-200 flex items-center justify-center text-xs font-bold hover:bg-gray-100 cursor-pointer"
                        >
                          -
                        </button>
                        <span className="text-xs font-bold text-gray-800">{item.qty}</span>
                        <button
                          type="button"
                          onClick={(e) => addToCart(item.id, e)}
                          className="w-6 h-6 rounded-md bg-white border border-gray-200 flex items-center justify-center text-xs font-bold hover:bg-gray-100 cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}

                {isCartEmpty && (
                  <div className="text-center py-8 px-3">
                    <div className="w-10 h-10 rounded-full bg-gray-50 text-gray-400 mx-auto flex items-center justify-center mb-2">
                      <ShoppingBag size={18} />
                    </div>
                    <p className="text-xs font-semibold text-gray-600">Your cart is empty</p>
                    <p className="text-[11px] text-gray-400 mt-1">Pick a cut to add packs</p>
                  </div>
                )}
              </div>

              {!isCartEmpty && (
                <div className="space-y-2.5 pt-3 border-t border-gray-100">
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>Subtotal</span>
                    <span className="font-semibold text-gray-800">{currency}{cartSubtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>GST (5%)</span>
                    <span className="font-semibold text-gray-800">{currency}{gstAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-gray-900 pt-2 border-t border-dashed border-gray-200">
                    <span>Total Amount</span>
                    <span className="text-base text-[#0f3d2e]">{currency}{totalAmount.toFixed(2)}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate('/cart')}
                    className="w-full mt-3 bg-[#42cbf5] hover:bg-[#1dc1f2] text-gray-900 font-bold py-3 rounded-xl transition-all shadow-md shadow-blue-100 hover:shadow-lg active:scale-95 flex items-center justify-center gap-2 cursor-pointer text-sm"
                  >
                    Confirm Order
                  </button>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* QUANTITY / WEIGHT & FISH COVERAGE INFO MODAL */}
      <WeightInfoModal
        isOpen={weightModalState.isOpen}
        onClose={() => setWeightModalState((prev) => ({ ...prev, isOpen: false }))}
        product={weightModalState.product}
        qty={weightModalState.qty}
        cutName={weightModalState.cutName}
      />
    </div>
  );
}

function itemsInCart(cartItems, products) {
  const items = [];
  for (const itemId in cartItems) {
    if (cartItems[itemId] > 0) {
      const product = products.find((p) => p.id === itemId);
      if (product) {
        items.push({ ...product, qty: cartItems[itemId] });
      }
    }
  }
  return items;
}

export default ProductDetails;
