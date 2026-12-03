    import React, { useMemo } from 'react';
    import ProductCard from './ProductCard';
    import { useAppContext } from '../Context/AppContext';
    import { useNavigate } from 'react-router-dom';

    const TopProducts = () => {
        const { products } = useAppContext();
        const navigate = useNavigate();

        // Limit to 10-12 items to fill the dense grid
        const topProducts = useMemo(() => {
            if (!products) return [];
            return products.filter(p => p.inStock || true).slice(0, 10);
        }, [products]);

        return (
            <section className="py-10 sm:py-14 bg-gray-50/70">
                <div className="max-w-[1360px] mx-auto px-3 sm:px-6 md:px-12">

                    {/* Header - Golden Ratio Section Title (42px H2) */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 sm:mb-8 gap-4 border-b border-gray-200/80 pb-4">
                        <div className="text-left">
                            <span className="text-[#42cbf5] font-semibold text-sm">Best Sellers</span>
                            <h2 className="text-[28px] sm:text-[36px] lg:text-[42px] font-semibold text-[#0E3B34] mt-1">Top Selling Products</h2>
                            <div className="w-14 h-1 bg-[#7ED957] mt-2 rounded-full"></div>
                        </div>

                        <button
                            onClick={() => navigate('/products')}
                            className="hidden md:flex items-center gap-2 text-[#0E3B34] font-bold hover:text-[#42cbf5] transition-colors group text-sm px-6 py-2 border border-[#0E3B34]/20 rounded-full hover:border-[#42cbf5] cursor-pointer"
                        >
                            View All
                            <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                        </button>
                    </div>

                    {/* Grid - Restored Compact 5-Column Desktop Card Sizes */}
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-5 md:gap-6">
                        {topProducts.map((product) => (
                            <div key={product.id} className="w-full flex justify-center">
                                <ProductCard product={product} />
                            </div>
                        ))}
                    </div>

                    {/* Mobile View All */}
                    <div className="mt-10 text-center md:hidden">
                        <button
                            onClick={() => navigate('/products')}
                            className="px-8 py-3 bg-white border border-gray-200 rounded-full text-gray-800 font-bold shadow-sm hover:bg-gray-50 transition-colors uppercase tracking-wider text-xs"
                        >
                            View All Products
                        </button>
                    </div>

                </div>
            </section>
        );
    };

    export default TopProducts;
