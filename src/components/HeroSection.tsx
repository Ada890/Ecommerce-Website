import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import MyContext from '@context/myContext.ts';
import ShowcaseCard from "@components/ShowcaseCard.tsx";
import { products, fabrics } from '@constants/index.ts';
import HeroSec from '@assets/HeroSec.png';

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
        }, 5000);
        return () => clearInterval(interval);
    }, [isAutoPlay]);

    const pauseAutoPlay = () => {
        setIsAutoPlay(false);
        if (resumeTimeout.current) clearTimeout(resumeTimeout.current);
        resumeTimeout.current = setTimeout(() => setIsAutoPlay(true), 5000);
    };

    const handleTouchEnd = () => {
        const dx = touchEndX.current - touchStartX.current;
        if (dx > 50) { setCurrentSlide(c => (c - 1 + slidesCount) % slidesCount); pauseAutoPlay(); }
        else if (dx < -50) { setCurrentSlide(c => (c + 1) % slidesCount); pauseAutoPlay(); }
    };

    const sectionBg   = mode === 'dark' ? 'bg-gray-900' : 'bg-gray-100';
    const sectionText = mode === 'dark' ? 'text-gray-100' : 'text-gray-900';
    const btnPrimary  = mode === 'dark'
        ? 'bg-blue-600 hover:bg-blue-700 text-white'
        : 'bg-blue-500 hover:bg-blue-600 text-white';
    const btnSecondary = mode === 'dark'
        ? 'bg-gray-800 hover:bg-gray-700 text-gray-100 border border-gray-700'
        : 'bg-white hover:bg-gray-100 text-gray-900 border border-gray-300';

    // hero slide used both in mobile and desktop
    const heroSlide = (
        <div
            className="relative rounded-lg overflow-hidden w-full h-full"
            style={{ backgroundImage: `url(${HeroSec})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
        >
            <div className="absolute bottom-4 left-4 right-4 flex justify-center gap-3">
                <Link to="/allproducts" className={`${btnPrimary} px-4 py-2 rounded-md font-medium transition`}>Shop Now</Link>
                <Link to="/about-us" className={`${btnSecondary} px-4 py-2 rounded-md font-medium transition`}>Learn More</Link>
            </div>
        </div>
    );

    const slides = [heroSlide, <ShowcaseCard key="products" title="Products" items={products} />, <ShowcaseCard key="fabrics" title="Fabrics" items={fabrics} />];

    return (
        <section className={`${sectionBg} ${sectionText} py-6 px-4 sm:px-6 lg:px-8`}>
            <div className="max-w-7xl mx-auto">
                {/* Mobile Carousel */}
                <div
                    className="md:hidden relative overflow-hidden h-72 sm:h-96"
                    onTouchStart={e => (touchStartX.current = e.touches[0].clientX)}
                    onTouchMove={e => (touchEndX.current = e.touches[0].clientX)}
                    onTouchEnd={handleTouchEnd}
                >
                    <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${currentSlide * 100}%)` }}>
                        {slides.map((slide, i) => (
                            <div key={i} className="min-w-full h-64 sm:h-80 px-4">
                                {slide}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Desktop Layout */}
                <div className={`hidden md:flex gap-8 p-6 items-center lg:justify-between`}>
                    <div className="flex-1 max-w-lg h-[445px]">{heroSlide}</div>
                    <div className="flex-1 flex flex-col justify-center gap-8">
                        <ShowcaseCard title="Products" items={products} />
                        <ShowcaseCard title="Fabrics" items={fabrics} />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
