import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import MyContext from '@context/myContext.ts';
import ShowcaseCard from "@components/ShowcaseCard.tsx";
import { products, fabrics } from '@constants/index.ts';

const HeroSection: React.FC = () => {
    const { mode } = useContext(MyContext);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isAutoPlay, setIsAutoPlay] = useState(true);
    const slidesCount = 3;

    const touchStartX = useRef(0);
    const touchEndX = useRef(0);
    const resumeTimeout = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (!isAutoPlay) return;
        const interval = setInterval(() => {
            setCurrentSlide(c => (c + 1) % slidesCount);
        }, 3000);
        return () => clearInterval(interval);
    }, [isAutoPlay]);

    const pauseAutoPlay = () => {
        setIsAutoPlay(false);
        if (resumeTimeout.current) clearTimeout(resumeTimeout.current);
        resumeTimeout.current = setTimeout(() => {
            setIsAutoPlay(true);
        }, 5000);
    };

    const handleTouchEnd = () => {
        const dx = touchEndX.current - touchStartX.current;
        const threshold = 50;
        if (dx > threshold) {
            setCurrentSlide(c => (c - 1 + slidesCount) % slidesCount);
            pauseAutoPlay();
        } else if (dx < -threshold) {
            setCurrentSlide(c => (c + 1) % slidesCount);
            pauseAutoPlay();
        }
    };

    const sectionBg = mode === 'dark' ? 'bg-gray-900' : 'bg-gray-100';
    const sectionText = mode === 'dark' ? 'text-gray-100' : 'text-gray-900';
    const btnPrimary =
        mode === 'dark'
            ? 'bg-blue-600 hover:bg-blue-700'
            : 'bg-blue-400 hover:bg-blue-500';
    const btnSecondary =
        mode === 'dark'
            ? 'border-gray-500 hover:border-gray-400 text-gray-200'
            : 'border-gray-300 hover:border-gray-200 text-gray-700';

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
                <Link
                    to="/about-us"
                    className={`bg-transparent border ${btnSecondary} px-4 py-2 rounded-md font-medium transition-colors text-sm`}
                >
                    Learn More
                </Link>
            </div>
        </div>
    );

    const slides = [
        heroSlide,
        <ShowcaseCard key="products" title="Products" items={products} />,
        <ShowcaseCard key="fabrics" title="Fabrics" items={fabrics} />,
    ];

    return (
        <section className={`${sectionBg} ${sectionText} py-8 px-4 sm:px-6 lg:px-8`}>
            <div className="max-w-7xl mx-auto">
                {/* Mobile Carousel */}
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
                        {slides.map((slide, i) => (
                            <div key={i} className="min-w-full px-4">
                                {slide}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Desktop Layout */}
                <div className="hidden md:block">
                    <div className={`rounded-lg overflow-hidden flex flex-col md:flex-row gap-8 p-6 ${sectionBg} ${sectionText}`}>
                        <div className="flex-1 flex flex-col justify-center">{heroSlide}</div>
                        <div className="flex-1 flex flex-col gap-8">
                            <ShowcaseCard title="Products" items={products} />
                            <ShowcaseCard title="Fabrics" items={fabrics} />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
