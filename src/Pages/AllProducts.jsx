import React from 'react';
import { useAppContext } from '../Context/AppContext';
import ProductCard from '../Components/ProductCard';

const AllProducts = () => {
  const { products } = useAppContext();

  return (
    <main className="relative z-20 min-h-screen pb-32 sm:pb-[350px] bg-white">
      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 md:px-12 py-8 sm:py-14">
        <h2 className="text-[28px] sm:text-[36px] lg:text-[42px] font-extrabold text-center mb-6 sm:mb-12 text-[#0f3d2e]">
          All Products
        </h2>

        {/* Restored 5-column desktop product card size */}

        {(!products || products.length === 0) ? (
          <p className="text-center text-gray-500 text-lg">No products found. (Context check: {products ? 'Loaded' : 'Null'})</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-6">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default AllProducts;;