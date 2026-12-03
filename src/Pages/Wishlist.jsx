import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../Context/AppContext';
import ProductCard from '../Components/ProductCard';
import { Heart, ShoppingBag, Trash2, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

function Wishlist() {
  const { wishlist, products, clearWishlist } = useAppContext();
  const navigate = useNavigate();

  // Find products that are in the user's wishlist
  const wishlistProducts = products.filter((product) =>
    wishlist?.includes(product.id)
  );

  return (
    <div className="min-h-screen bg-gray-50/60 pt-32 pb-20 px-4 md:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto">
        {/* Header Breadcrumb & Title */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-black mb-2 transition-colors group cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              <span>Back</span>
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#42cbf5]/15 border border-[#42cbf5]/30 flex items-center justify-center text-[#0e3b34]">
                <Heart className="w-5 h-5 fill-[#42cbf5] text-[#42cbf5]" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight">
                  My Wishlist
                </h1>
                <p className="text-sm text-gray-500 font-medium">
                  {wishlistProducts.length === 1
                    ? "1 item saved in your wishlist"
                    : `${wishlistProducts.length} items saved in your wishlist`}
                </p>
              </div>
            </div>
          </div>

          {/* Action buttons when items exist */}
          {wishlistProducts.length > 0 && (
            <div className="flex items-center gap-3">
              <button
                onClick={clearWishlist}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-all border border-red-200/60 shadow-sm cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Clear All</span>
              </button>
              <button
                onClick={() => navigate('/products')}
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-black bg-[#42cbf5] hover:bg-[#34bee9] rounded-xl transition-all shadow-sm hover:shadow-md cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Explore More</span>
              </button>
            </div>
          )}
        </div>

        {/* Content Body */}
        {wishlistProducts.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
          >
            {wishlistProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </motion.div>
        ) : (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-3xl p-10 md:p-16 text-center border border-gray-100 shadow-[0_8px_30px_rgba(0,0,0,0.04)] max-w-xl mx-auto my-12"
          >
            <div className="w-20 h-20 mx-auto rounded-full bg-[#42cbf5]/10 border border-[#42cbf5]/30 flex items-center justify-center text-[#42cbf5] mb-6">
              <Heart className="w-10 h-10 stroke-[1.5]" />
            </div>
            <h2 className="text-xl md:text-2xl font-black text-gray-900 mb-2">
              Your wishlist is empty
            </h2>
            <p className="text-gray-500 text-sm md:text-base leading-relaxed mb-8 max-w-md mx-auto">
              Explore our freshly caught seafood and click the heart icon on any product card to save your favorites here.
            </p>
            <button
              onClick={() => navigate('/products')}
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#42cbf5] hover:bg-[#34bee9] text-black font-bold text-sm md:text-base rounded-full shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5" />
              <span>Browse Fresh Fish & Seafood</span>
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default Wishlist;
