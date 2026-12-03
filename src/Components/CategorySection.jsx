import React, { useEffect, useState } from 'react';
import { useAppContext } from '../Context/AppContext';
import { categories as defaultCategories } from '../assets/assets';
import { FishSkeletonLoader } from './LoadingScreen';

const CategorySection = () => {
    const { navigate, axios } = useAppContext();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    const fallbackMap = {
        'fish & seafood': '/categories/fish-seafood.jpg',
        'poultry': '/categories/poultry.jpg',
        'mutton': '/categories/mutton.jpg',
        'fresh cuts': '/categories/fresh-cuts.jpg',
        'ready to cook': '/categories/ready-to-cook.jpg',
        'ready to eat': '/categories/ready-to-eat.jpg',
        'combo': '/categories/combo.jpg',
    };

    const getCategoryImage = (cat) => {
        const key = cat.name?.toLowerCase().trim() || '';
        const local =
            fallbackMap[key] ||
            (key.includes('sea') || key.includes('fish') ? '/categories/fish-seafood.jpg' : null) ||
            (key.includes('poultry') || key.includes('chicken') ? '/categories/poultry.jpg' : null) ||
            (key.includes('mutton') || key.includes('goat') ? '/categories/mutton.jpg' : null) ||
            (key.includes('cut') ? '/categories/fresh-cuts.jpg' : null) ||
            (key.includes('cook') ? '/categories/ready-to-cook.jpg' : null) ||
            (key.includes('eat') ? '/categories/ready-to-eat.jpg' : null) ||
            (key.includes('combo') ? '/categories/combo.jpg' : null);
        return local || cat.image || defaultCategories[0]?.image;
    };

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const { data } = await axios.get('/api/category/public-list');
                if (data.success) {
                    setCategories(data.categories);
                }
            } catch (error) {
                console.error("Error fetching categories:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCategories();
    }, [axios]);

    if (loading) return (
        <div className="py-12 flex justify-center">
            <FishSkeletonLoader label="Loading Categories..." />
        </div>
    );
    if (categories.length === 0) return null;

    // Gradient definitions for the blobs (cycling through them)
    // Gradients: Teal→Aqua, Coral→Orange, Red→Soft Pink, Olive→Lime, Purple→Violet
    const gradients = [
        "from-teal-400 to-cyan-300",
        "from-amber-400 to-orange-300",
        "from-red-400 to-rose-300",
        "from-lime-500 to-green-400",
        "from-purple-400 to-violet-300",
        "from-blue-400 to-sky-300"
    ];

    return (
        <section className="pt-6 pb-10 sm:pb-14 bg-white" id="category-section">
            <div className="max-w-[1360px] mx-auto px-3 sm:px-6 md:px-12">

                {/* Balanced Section Title with Golden Ratio Scale (42px H2) */}
                <div className="mb-8 text-center">
                    <h2 className="text-[28px] sm:text-[36px] lg:text-[42px] font-semibold text-gray-900">Explore Categories</h2>
                    <div className="w-16 h-1 bg-[#42cbf5] rounded-full mx-auto mt-2.5"></div>
                </div>

                {/* Restored 5-Column Category Card Grid on Desktop (static cards, no tilt animation) */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5 md:gap-6">
                    {categories.map((cat, index) => {
                        const gradient = gradients[index % gradients.length];
                        const imageSrc = getCategoryImage(cat);
                        const fallbackSrc = fallbackMap[cat.name?.toLowerCase().trim()];

                        return (
                            <div
                                key={cat.id}
                                onClick={() => {
                                    navigate(`/products/${cat.name}`);
                                    window.scrollTo(0, 0);
                                }}
                                className="relative bg-white rounded-[24px] w-full aspect-[4/4.3] p-5 shadow-[0_8px_28px_rgba(0,0,0,0.06)] border border-gray-100 hover:shadow-[0_14px_32px_rgba(12,36,28,0.1)] cursor-pointer overflow-hidden group transition-shadow duration-200 flex flex-col items-center justify-center gap-4"
                            >
                                <div className={`absolute top-[-20%] left-[-10%] w-[150%] h-[100%] bg-gradient-to-br ${gradient} opacity-15 blur-3xl rounded-[100%] pointer-events-none`} />

                                <div className="relative w-[134px] h-[134px] sm:w-[146px] sm:h-[146px] z-10">
                                    <div className="w-full h-full rounded-[22px] shadow-[0_14px_26px_rgba(9,31,23,0.22)] ring-1 ring-[#0f3d2e]/15 overflow-hidden bg-[#0c241c] relative">
                                        <img
                                            src={imageSrc}
                                            alt={cat.name}
                                            className="w-full h-full object-cover object-center"
                                            onError={(e) => {
                                                if (fallbackSrc && e.target.src !== fallbackSrc) {
                                                    e.target.src = fallbackSrc;
                                                }
                                            }}
                                        />
                                        <div className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/15" />
                                    </div>
                                </div>

                                <h4 className="relative z-10 text-lg leading-[1.4] font-bold text-gray-800 group-hover:text-[#0f3d2e] transition-colors capitalize text-center px-2">
                                    {cat.name}
                                </h4>
                            </div>
                        );
                    })}
                </div>

            </div>
        </section>
    );
};

export default CategorySection;
