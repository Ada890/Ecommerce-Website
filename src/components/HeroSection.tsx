import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import MyContext from '@context/myContext.ts';
import { Showcase } from '@/types/type.ts';

const HeroSection: React.FC = () => {
    const { mode } = useContext(MyContext);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isAutoPlay, setIsAutoPlay]   = useState(true);
    const slidesCount = 3;

    // refs for managing touch/swipe
    const touchStartX   = useRef(0);
    const touchEndX     = useRef(0);
    const resumeTimeout = useRef<NodeJS.Timeout | null>(null);

    // auto-play effect, depends on isAutoPlay
    useEffect(() => {
        if (!isAutoPlay) return;

        const interval = setInterval(() => {
            setCurrentSlide(c => (c + 1) % slidesCount);
        }, 3000);

        return () => clearInterval(interval);
    }, [isAutoPlay]);

    // pause auto-play for 5s after manual swipe
    const pauseAutoPlay = () => {
        setIsAutoPlay(false);
        if (resumeTimeout.current) clearTimeout(resumeTimeout.current);
        resumeTimeout.current = setTimeout(() => {
            setIsAutoPlay(true);
        }, 5000);
    };

    // handle end of touch
    const handleTouchEnd = () => {
        const dx = touchEndX.current - touchStartX.current;
        const threshold = 50; // px

        if (dx > threshold) {
            // swipe right → previous slide
            setCurrentSlide(c => (c - 1 + slidesCount) % slidesCount);
            pauseAutoPlay();
        } else if (dx < -threshold) {
            // swipe left → next slide
            setCurrentSlide(c => (c + 1) % slidesCount);
            pauseAutoPlay();
        }
    };

    // styling vars
    const sectionBg   = mode === 'dark' ? 'bg-gray-900' : 'bg-gray-100';
    const sectionText = mode === 'dark' ? 'text-gray-100' : 'text-gray-900';
    const cardBg      = mode === 'dark' ? 'bg-gray-800'    : 'bg-white';
    const innerBg     = mode === 'dark' ? 'rgb(55, 65, 81)' : 'rgb(229, 231, 235)';
    const btnPrimary  = mode === 'dark' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-400 hover:bg-blue-500';
    const btnSecondary= mode === 'dark'
        ? 'border-gray-500 hover:border-gray-400 text-gray-200'
        : 'border-gray-300 hover:border-gray-200 text-gray-700';

    // your data
    const products: Showcase[] = [
        { icon: '👕', label: 'Shirt', category: 'shirts' },
        { icon: '👖', label: 'Pant',  category: 'pants'  },
        { icon: '👔', label: 'Kurta', category: 'kurtas' },
        { icon: '👘', label: 'Dhoti', category: 'dhotis' },
    ];
    const fabrics: Showcase[] = [
        { icon: '🧵', label: 'Khadi',  category: 'fabrics', subCategory: 'khadi'  },
        { icon: '🪡', label: 'Lenin',  category: 'fabrics', subCategory: 'lenin'  },
        { icon: '🧣', label: 'Silk',   category: 'fabrics', subCategory: 'silk'   },
        { icon: '🧶', label: 'Cotton', category: 'fabrics', subCategory: 'cotton' },
    ];

    const makeCard = (title: string, items: Showcase[]) => (
        <div className={`${cardBg} p-4 sm:p-6 rounded-lg`}>
            <h2 className="text-lg sm:text-xl font-semibold mb-3">{title}</h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-4">
                {items.map((item, i) => {
                    const to = item.subCategory
                        ? `/category/${item.category}/${item.subCategory}`
                        : `/category/${item.category}`;
                    return (
                        <Link
                            key={i}
                            to={to}
                            className="flex flex-col items-center p-3 rounded-lg transition-shadow hover:shadow-lg"
                            style={{ backgroundColor: innerBg }}
                        >
                            <span className="text-2xl sm:text-3xl">{item.icon}</span>
                            <p className="mt-1 text-sm">{item.label}</p>
                        </Link>
                    );
                })}
            </div>
            <div className="mt-3 text-right">
                <Link to="/allproducts" className="text-blue-500 hover:underline text-sm">
                    View all &rarr;
                </Link>
            </div>
        </div>
    );

    const heroSlide = (
        <div className={`${sectionBg} ${sectionText} py-8 px-4 sm:px-6 lg:px-8 rounded-lg`}>
            <h1 className="text-xl sm:text-3xl md:text-5xl font-bold mb-3">
                Don’t miss out on exclusive deals.
            </h1>
            <p className="text-sm sm:text-base mb-4">
                Unlock even more exclusive member deals when you become a Plus or Diamond member.....
            </p>
            <div className="flex gap-2">
                <Link
                    to="/allproducts"
                    className={`${btnPrimary} text-white px-4 py-2 rounded-md font-medium transition-colors text-sm`}
                >
                    Shop Now
                </Link>
                <button className={`bg-transparent border ${btnSecondary} px-4 py-2 rounded-md font-medium transition-colors text-sm`}>
                    Learn more
                </button>
            </div>
        </div>
    );

    const slides = [ heroSlide, makeCard('Products', products), makeCard('Fabrics', fabrics) ];

    return (
        <section className={`${sectionBg} ${sectionText} py-8 px-4 sm:px-6 lg:px-8`}>
            <div className="max-w-7xl mx-auto">
                {/* Mobile: swipeable + auto-play */}
                <div
                    className="md:hidden relative overflow-hidden"
                    onTouchStart={e => { touchStartX.current = e.touches[0].clientX; }}
                    onTouchMove={e => { touchEndX.current = e.touches[0].clientX; }}
                    onTouchEnd={handleTouchEnd}
                >
                    <div
                        className="flex transition-transform duration-500 ease-out"
                        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
                    >
                        {slides.map((s, i) => (
                            <div key={i} className="min-w-full px-4">{s}</div>
                        ))}
                    </div>
                </div>

                {/* Desktop Layout */}
                <div className="hidden md:block">
                    <div className={`${sectionBg} ${sectionText} rounded-lg overflow-hidden flex flex-col md:flex-row gap-8 p-6`}>
                        <div className="flex-1 flex flex-col justify-center">
                            {heroSlide}
                        </div>
                        <div className="flex-1 flex flex-col gap-8">
                            {makeCard('Products', products)}
                            {makeCard('Fabrics', fabrics)}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
