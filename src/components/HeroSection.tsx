import React, { useContext, useEffect, useState } from 'react';
import MyContext from '@context/myContext.ts';

const HeroSection: React.FC = () => {
    const { mode } = useContext(MyContext);
    const [currentSlide, setCurrentSlide] = useState(0);
    const slidesCount = 3;

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slidesCount);
        }, 3000); // change slide every 3 seconds
        return () => clearInterval(interval);
    }, []);

    // Dynamic styling based on mode
    const sectionBg = mode === 'dark' ? 'bg-gray-900' : 'bg-gray-100';
    const sectionText = mode === 'dark' ? 'text-gray-100' : 'text-gray-900';
    const heroBtnBg = mode === 'dark' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-400 hover:bg-blue-500';
    const borderColor = mode === 'dark' ? 'border-gray-500' : 'border-gray-300';

    // Hero Card
    const heroSlide = (
        <div className={`${sectionBg} ${sectionText} py-8 px-4 sm:px-6 lg:px-8 rounded-lg`}>
            <h1 className="text-xl sm:text-3xl md:text-5xl font-bold mb-3">
                Don’t miss out on exclusive deals.
            </h1>
            <p className="text-sm sm:text-base mb-4">
                Unlock even more exclusive member deals when you become a Flowbite Plus or Diamond member.
            </p>
            <div className="flex gap-2">
                <button className={`${heroBtnBg} text-white px-4 py-2 rounded-md font-medium transition-colors text-sm`}>
                    Shop Now
                </button>
                <button className={`bg-transparent border ${borderColor} hover:${mode === 'dark' ? 'border-gray-400' : 'border-gray-200'} ${mode === 'dark' ? 'text-gray-200' : 'text-gray-700'} px-4 py-2 rounded-md font-medium transition-colors text-sm`}>
                    Learn more
                </button>
            </div>
        </div>
    );

    // Products Card
    const productsSlide = (
        <div className={`${mode === 'dark' ? 'bg-gray-800' : 'bg-white'} p-4 sm:p-6 rounded-lg`}>
            <h2 className="text-lg sm:text-xl font-semibold mb-3">Products</h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-4">
                {[
                    { icon: '👕', label: 'Shirt' },
                    { icon: '👖', label: 'Pant' },
                    { icon: '👔', label: 'Kurta' },
                    { icon: '👘', label: 'Dhoti' },
                ].map((item, index) => (
                    <div
                        key={index}
                        className="flex flex-col items-center p-3 rounded-lg"
                        style={{
                            backgroundColor: mode === 'dark' ? 'rgb(55, 65, 81)' : 'rgb(229, 231, 235)',
                        }}
                    >
                        <span className="text-2xl sm:text-3xl">{item.icon}</span>
                        <p className="mt-1 text-sm">{item.label}</p>
                    </div>
                ))}
            </div>
            <div className="mt-3 text-right">
                <a href="#" className="text-blue-500 hover:underline text-sm">
                    Shop now &rarr;
                </a>
            </div>
        </div>
    );

    // Fabrics Card
    const fabricsSlide = (
        <div className={`${mode === 'dark' ? 'bg-gray-800' : 'bg-white'} p-4 sm:p-6 rounded-lg`}>
            <h2 className="text-lg sm:text-xl font-semibold mb-3">Fabrics</h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-4">
                {[
                    { icon: '🧵', label: 'Khadi' },
                    { icon: '🪡', label: 'Lenin' },
                    { icon: '🧣', label: 'Silk' },
                    { icon: '🧶', label: 'Cotton' },
                ].map((item, index) => (
                    <div
                        key={index}
                        className="flex flex-col items-center p-3 rounded-lg"
                        style={{
                            backgroundColor: mode === 'dark' ? 'rgb(55, 65, 81)' : 'rgb(229, 231, 235)',
                        }}
                    >
                        <span className="text-2xl sm:text-3xl">{item.icon}</span>
                        <p className="mt-1 text-sm">{item.label}</p>
                    </div>
                ))}
            </div>
            <div className="mt-3 text-right">
                <a href="#" className="text-blue-500 hover:underline text-sm">
                    Shop now &rarr;
                </a>
            </div>
        </div>
    );

    // Array of slides for mobile carousel
    const slides = [heroSlide, productsSlide, fabricsSlide];

    return (
        <section className={`${sectionBg} ${sectionText} py-8 px-4 sm:px-6 lg:px-8`}>
            <div className="max-w-7xl mx-auto">
                {/* Mobile Auto-Slider */}
                <div className="md:hidden relative">
                    <div className="overflow-hidden">
                        <div
                            className="flex transition-transform duration-500 ease-out"
                            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
                        >
                            {slides.map((slide, index) => (
                                <div key={index} className="min-w-full">
                                    {slide}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Desktop Layout */}
                <div className="hidden md:block">
                    {/* Wrap the desktop layout in a rounded container */}
                    <div className={`${sectionBg} ${sectionText} rounded-lg overflow-hidden flex flex-col md:flex-row gap-8 p-6`}>
                        {/* Left Side: Hero Text Block */}
                        <div className="flex-1 flex flex-col justify-center">{heroSlide}</div>
                        {/* Right Side: Stacked Cards */}
                        <div className="flex-1 flex flex-col gap-8">
                            {productsSlide}
                            {fabricsSlide}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
