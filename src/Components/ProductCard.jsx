import React, { useState } from 'react';
import { useAppContext } from '../Context/AppContext';

function ProductCard({ product }) {
  const { currency, addToCart, removeFromCart, cartItems, navigate, toggleWishlist, isInWishlist } = useAppContext();
  const [isHovered, setIsHovered] = useState(false);
  const inWishlist = isInWishlist ? isInWishlist(product?.id) : false;

  return product && (
    <div
      onClick={() => {
        navigate(`/products/${product.category.toLowerCase()}/${product.id}`);
        scrollTo(0, 0);
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative w-full aspect-[3/4] min-h-[225px] rounded-2xl sm:rounded-[22px] overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.14)] cursor-pointer transition-all duration-300 hover:shadow-[0_20px_40px_rgba(0,0,0,0.22)] hover:-translate-y-1 border border-gray-100/10"
    >
      {/* Background Image anchored on Rule-of-Thirds upper focal intersection */}
      <img
        className="absolute inset-0 w-full h-full object-cover object-[50%_33%] transition-transform duration-700 group-hover:scale-105"
        src={product.image && Array.isArray(product.image) && product.image.length > 0 ? product.image[0] : (product.image || 'https://placehold.co/600x800?text=No+Image')}
        alt={product.name}
        onError={(e) => { e.target.src = 'https://placehold.co/600x800?text=No+Image' }}
      />

      {/* Bottom Blur + Gradient Overlay */}
      <div
        className="absolute bottom-0 left-0 w-full min-h-[54%] sm:min-h-[48%] bg-gradient-to-t from-black via-black/85 to-transparent backdrop-blur-[6px] flex flex-col justify-end pt-6 sm:pt-8 pb-3 sm:pb-4 px-2.5 sm:px-4 transition-all duration-300"
      >
        <div className="flex flex-col gap-1 sm:gap-1.5 mb-[42px] sm:mb-[52px]">
          <h3 className="!text-white font-semibold text-[13px] min-[380px]:text-[15px] sm:text-[18px] leading-[1.32] sm:leading-[1.4] py-0.5 drop-shadow-md line-clamp-2 break-words" style={{ color: '#FFFFFF' }}>
            {product.name}
          </h3>
          <div className="mt-0.5 flex items-center justify-between gap-1">
            <div className="flex items-baseline gap-1 min-w-0">
              <span className="!text-white font-bold text-sm sm:text-lg whitespace-nowrap" style={{ color: '#FFFFFF' }}>
                {currency}{product.offerPrice || product.price}
              </span>
              {product.offerPrice && (
                <span className="hidden sm:inline text-gray-400 text-xs line-through">
                  {currency}{product.price}
                </span>
              )}
            </div>
            <div className="flex items-center gap-0.5 sm:gap-1 bg-black/50 px-1.5 sm:px-2 py-0.5 rounded-full border border-white/15 backdrop-blur-sm shrink-0 whitespace-nowrap">
              <span className="text-[#facc15] text-[10px] sm:text-xs">★</span>
              <span className="!text-white text-[10px] sm:text-xs font-bold" style={{ color: '#FFFFFF' }}>
                {product.rating || 4.5}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Top-Left Category Badge */}
      <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex flex-col gap-1">
        <div className="bg-black/40 backdrop-blur-md text-white text-[10px] sm:text-xs font-medium px-2 py-0.5 sm:px-3 sm:py-1 rounded-full shadow-sm border border-white/25 capitalize truncate max-w-[95px] sm:max-w-none">
          {product.category}
        </div>
        {(product.rating >= 4.5 || product.reviews > 20) && (
          <div className="hidden sm:flex bg-black/55 backdrop-blur-md text-white text-xs font-medium px-2.5 py-0.5 rounded-full border border-white/20 shadow-sm items-center gap-1 w-fit">
            Top Pick
          </div>
        )}
      </div>

      {/* Top-Right Wishlist Icon */}
      <div className="absolute top-2 right-2 sm:top-3 sm:right-3 z-20 pointer-events-auto">
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist?.(product.id);
          }}
          aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full backdrop-blur-md flex items-center justify-center transition-all border shadow-sm group-hover:scale-105 cursor-pointer ${
            inWishlist
              ? "bg-[#42cbf5] text-black border-[#42cbf5] shadow-[0_0_12px_rgba(66,203,245,0.6)]"
              : "bg-white/15 text-white hover:bg-[#42cbf5] hover:text-black border-white/20"
          }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill={inWishlist ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth={inWishlist ? 0 : 2}
            className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform active:scale-125"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
            />
          </svg>
        </button>
      </div>

      {/* Add to Cart / Quantity Controls */}
      <div
        className="absolute bottom-2 left-2 right-2 sm:bottom-3 sm:left-3 sm:right-3 z-20 pointer-events-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {!cartItems?.[product.id] ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              addToCart(product.id, e);
            }}
            className="w-full bg-white text-black font-bold text-xs sm:text-sm py-1.5 sm:py-2 rounded-full hover:bg-[#42cbf5] hover:text-black hover:scale-[1.02] hover:shadow-lg transition-all flex items-center justify-center gap-1.5 active:scale-95 border-none cursor-pointer"
          >
            Add to Cart
          </button>
        ) : (
          <div className="w-full bg-white/95 backdrop-blur-md text-black rounded-full p-0.5 sm:p-1 shadow-lg border border-[#42cbf5]/60 flex items-center justify-between">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeFromCart(product.id);
              }}
              aria-label="Decrease quantity"
              className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-gray-100 hover:bg-red-50 hover:text-red-600 text-black flex items-center justify-center transition-all active:scale-90 cursor-pointer shrink-0"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 sm:w-4 sm:h-4">
                <path fillRule="evenodd" d="M4 10a.75.75 0 01.75-.75h10.5a.75.75 0 010 1.5H4.75A.75.75 0 014 10z" clipRule="evenodd" />
              </svg>
            </button>
            <div className="flex items-center gap-1 px-1 select-none whitespace-nowrap">
              <span className="font-bold text-xs sm:text-sm text-[#0f3d2e]">{cartItems[product.id]}</span>
              <span className="hidden min-[410px]:inline text-[11px] sm:text-xs font-semibold text-gray-600">in bag</span>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                addToCart(product.id, e);
              }}
              aria-label="Increase quantity"
              className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-[#42cbf5] hover:bg-[#22b8e8] text-black flex items-center justify-center transition-all active:scale-90 shadow-sm cursor-pointer shrink-0"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 sm:w-4 sm:h-4">
                <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductCard;
