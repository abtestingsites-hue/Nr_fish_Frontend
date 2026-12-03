import React, { useState, useEffect } from 'react';
import { assets, categories } from '../assets/assets';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../Context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Fish, Drumstick, Shell, Waves } from 'lucide-react';

const wallpapers = [
    { src: '/Wallpaper.jpg', flip: true },
    { src: '/wallpaper2.jpg', flip: true },
    { src: '/wallpaper3.jpg', flip: true },
    { src: '/wallpaper4.jpg', flip: true },
    { src: '/wallpaper5.jpg', flip: true },
    { src: '/wallpaper6.jpg', flip: true },
    { src: '/wallpaper7.jpg', flip: false }, // Originally on the right; keeping normal so fish cuts stay clearly on the right
    { src: '/wallpaper8.jpg', flip: true },
    { src: '/wallpaper10.jpg', flip: false } // Originally on the right; keeping normal so fish plate stays clearly on the right
];

const HeroSection = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const navigate = useNavigate();
    const { setSearchQuery } = useAppContext();

    // Auto rotate wallpaper slideshow with sliding left-to-right animation every 4.5 seconds
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentImageIndex((prev) => (prev + 1) % wallpapers.length);
        }, 4500);
        return () => clearInterval(timer);
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        const term = searchTerm.trim().toLowerCase();

        if (term) {
            const matchedCategory = categories.find(cat =>
                cat.text.toLowerCase().includes(term) ||
                cat.path.toLowerCase().includes(term)
            );

            if (matchedCategory) {
                setSearchQuery("");
                navigate(`/products/${encodeURIComponent(matchedCategory.text)}`);
            } else {
                setSearchQuery(searchTerm);
                navigate('/products');
            }
        }
    };

    return (
        <section id="hero-section" className="relative min-h-[90vh] w-full overflow-hidden flex items-center">

            {/* WALLPAPER SLIDESHOW BACKGROUND - TRUE PHYSICAL CAROUSEL TRACK (RIGHT TO LEFT) */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                <motion.div
                    className="flex h-full"
                    style={{ width: `${wallpapers.length * 100}%` }}
                    animate={{ x: `-${currentImageIndex * (100 / wallpapers.length)}%` }}
                    transition={{ duration: 1.0, ease: [0.32, 0.72, 0, 1] }}
                >
                    {wallpapers.map((item, idx) => (
                        <div
                            key={idx}
                            className="relative h-full flex-shrink-0 bg-cover bg-no-repeat"
                            style={{
                                width: `${100 / wallpapers.length}%`,
                                backgroundImage: `url('${item.src}')`,
                                backgroundPosition: item.flip ? "left center" : "right center",
                                transform: item.flip ? "scaleX(-1)" : "none",
                            }}
                        />
                    ))}
                </motion.div>
            </div>

            {/* CINEMATIC GOLDEN-RATIO SCRIM - Protects Left Third (38.2%), showcases Right Two-Thirds (61.8%) */}
            <div
                className="absolute inset-0 z-0 pointer-events-none"
                style={{
                    background: 'linear-gradient(to right, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.68) 38%, rgba(0,0,0,0.24) 68%, rgba(0,0,0,0.06) 100%)'
                }}
            />

            {/* Slideshow Indicator Dots - Aligned to Right Grid Rail above curve */}
            <div className="absolute bottom-14 md:bottom-16 right-6 md:right-12 z-20 flex items-center gap-2">
                {wallpapers.map((_, idx) => (
                    <button
                        key={idx}
                        onClick={() => setCurrentImageIndex(idx)}
                        aria-label={`Go to slide ${idx + 1}`}
                        className={`transition-all duration-300 rounded-full cursor-pointer ${
                            idx === currentImageIndex
                                ? 'w-8 h-2.5 bg-[#42cbf5] shadow-[0_0_10px_rgba(66,203,245,0.8)]'
                                : 'w-2.5 h-2.5 bg-white/40 hover:bg-white/80'
                        }`}
                    />
                ))}
            </div>

            {/* HERO CONTENT - Aligned to Shared Container Grid Rail & Rule of Thirds */}
            <div className="relative z-10 w-full max-w-[1360px] mx-auto px-4 sm:px-6 md:px-12 pt-20 sm:pt-24 pb-14 sm:pb-16 flex items-center">

                {/* Left Golden Minor Column (~38.2% / max 520px) */}
                <div className="w-full max-w-[520px] flex flex-col">

                    {/* Headline - True Golden Ratio Modular Type Scale (~68px / ~42px / ~26px) */}
                    <h1 className="flex flex-col gap-2 sm:gap-3 font-normal drop-shadow-lg tracking-wide [word-spacing:0.35em] sm:[word-spacing:0.42em]">
                        <span
                            className="text-[26px] sm:text-[34px] lg:text-[42px] leading-[1.42]"
                            style={{ color: '#E5E7EB' }}
                        >
                            Order Healthy And
                        </span>
                        <span
                            style={{ color: '#7CFF6B' }}
                            className="filter drop-shadow-[0_4px_15px_rgba(124,255,107,0.3)] text-[40px] sm:text-[54px] lg:text-[68px] leading-[1.32]"
                        >
                            Fresh Food
                        </span>
                        <span
                            style={{ color: '#D1D5DB' }}
                            className="text-[20px] sm:text-[24px] lg:text-[26px] font-normal leading-[1.48]"
                        >
                            Any Time
                        </span>
                    </h1>

                    {/* Search Bar - Aligned Flush with Left Rail */}
                    <form onSubmit={handleSearch} className="relative w-full max-w-[480px] group mt-7">
                        <div className="relative overflow-hidden rounded-full bg-white shadow-[0_12px_36px_rgba(0,0,0,0.45)] transition-all duration-300 ring-4 ring-transparent focus-within:ring-[#7ed957]/30 transform hover:scale-[1.01]">
                            <input
                                type="text"
                                className="w-full bg-transparent text-[#0b0b0b] h-[58px] pl-6 pr-16 focus:outline-none text-base md:text-lg placeholder-gray-500 font-medium"
                                placeholder="Search 'Seafood'..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <button
                                type="submit"
                                className="absolute right-1.5 top-1.5 bottom-1.5 bg-[#42cbf5] hover:bg-[#1dc1f2] text-[#0b0b0b] w-[46px] h-[46px] rounded-full flex items-center justify-center transition-transform hover:rotate-12 shadow-md cursor-pointer"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </button>
                        </div>
                    </form>

                    {/* Popular Search Items - Transparent floating style with clean spacing */}
                    <div className="mt-6 pl-0.5">
                        <p className="text-gray-200 text-sm font-semibold mb-3 drop-shadow tracking-wide leading-relaxed [word-spacing:0.35em]">Popular Search:</p>
                        <div className="flex flex-wrap items-center gap-5 sm:gap-7">
                            {[
                                { label: 'Seafood', Icon: Fish },
                                { label: 'Chicken', Icon: Drumstick },
                                { label: 'Prawns', Icon: Waves },
                                { label: 'Crab', Icon: Shell },
                            ].map(({ label, Icon }) => (
                                <button
                                    type="button"
                                    key={label}
                                    onClick={() => { setSearchQuery(label); navigate('/products') }}
                                    className="group flex items-center gap-2 py-1 text-white hover:text-[#42cbf5] drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer text-left border-b-2 border-transparent hover:border-[#42cbf5]"
                                >
                                    <Icon className="w-4 h-4 text-[#42cbf5] group-hover:scale-110 transition-transform" />
                                    <span className="text-sm sm:text-base font-bold tracking-wide">{label}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* BOTTOM ORGANIC CURVE - Subtle, Low-Profile Transition to Eliminate Dead White Gap */}
            <div className="absolute bottom-[-1px] left-0 w-full z-20 pointer-events-none">
                <svg
                    className="w-[104%] h-[38px] md:h-[48px] -ml-[2%]"
                    viewBox="0 0 1440 100"
                    preserveAspectRatio="none"
                >
                    <path
                        fill="#ffffff"
                        d="M0,45 C240,90 480,10 720,48 C960,86 1200,12 1440,48 L1440,101 L0,101 Z"
                    />
                </svg>
            </div>

        </section>
    );
};

export default HeroSection;
