import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import MyContext from '@context/myContext.ts';
import ShowcaseCard from "@components/ShowcaseCard.tsx";
import { products, fabrics } from '@constants/index.ts';
import { FaPause, FaPlay } from 'react-icons/fa';
import HeroSec from '@assets/HeroSec.webp';

const HeroSection: React.FC = () => {
    const { mode } = useContext(MyContext);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isAutoPlay, setIsAutoPlay] = useState(true);
    const [userPaused, setUserPaused] = useState(false);
    const [hoverPaused, setHoverPaused] = useState(false);
    const [focusPaused, setFocusPaused] = useState(false);
    const [reduceMotion, setReduceMotion] = useState(
        () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
    const slidesCount = 3;

    const carouselRef = useRef<HTMLElement | null>(null);
    const touchStartX = useRef(0);
    const touchEndX = useRef(0);
    const resumeTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        const query = window.matchMedia('(prefers-reduced-motion: reduce)');
        const onChange = (event: MediaQueryListEvent) => setReduceMotion(event.matches);
        query.addEventListener('change', onChange);
        return () => query.removeEventListener('change', onChange);
    }, []);

    const autoplayEnabled = isAutoPlay && !userPaused && !hoverPaused && !focusPaused && !reduceMotion;

    useEffect(() => {
        if (!autoplayEnabled) return undefined;
        const interval = setInterval(() => {
            setCurrentSlide(c => (c + 1) % slidesCount);
        }, 5000);
        return () => clearInterval(interval);
    }, [autoplayEnabled]);

    useEffect(() => () => {
        if (resumeTimeout.current) clearTimeout(resumeTimeout.current);
    }, []);

    // Pause autoplay while the carousel is hovered or has focus, via DOM
    // listeners on the (non-interactive) carousel container.
    useEffect(() => {
        const el = carouselRef.current;
        if (!el) return undefined;
        const onEnter = () => setHoverPaused(true);
        const onLeave = () => setHoverPaused(false);
        const onFocusIn = () => setFocusPaused(true);
        const onFocusOut = (event: FocusEvent) => {
            if (!el.contains(event.relatedTarget as Node | null)) setFocusPaused(false);
        };
        el.addEventListener('mouseenter', onEnter);
        el.addEventListener('mouseleave', onLeave);
        el.addEventListener('focusin', onFocusIn);
        el.addEventListener('focusout', onFocusOut);
        return () => {
            el.removeEventListener('mouseenter', onEnter);
            el.removeEventListener('mouseleave', onLeave);
            el.removeEventListener('focusin', onFocusIn);
            el.removeEventListener('focusout', onFocusOut);
        };
    }, []);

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

    // hero slide used both in mobile and desktop
    const heroSlide = (
        <div className="group relative h-full w-full overflow-hidden rounded-card shadow-card-hover">
            <img
                src={HeroSec}
                alt="Handwoven khadi fabric in natural dyes"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
                fetchPriority="high"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/85 via-charcoal-950/25 to-transparent" />
            <div className="relative flex h-full flex-col justify-end p-6 sm:p-8">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-sindoor-300">
                    Handwoven · Natural dyes · Since 1999
                </p>
                <h1 className="max-w-md font-display text-3xl font-semibold leading-tight text-white sm:text-4xl">
                    Woven by hand.<br />Worn with pride.
                </h1>
                <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                        to="/allproducts"
                        className="inline-flex h-11 items-center rounded-xl bg-sindoor-600 px-6 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-sindoor-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                        Shop the Collection
                    </Link>
                    <Link
                        to="/about-us"
                        className="inline-flex h-11 items-center rounded-xl border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                        Our Story
                    </Link>
                </div>
            </div>
        </div>
    );

    const slides = [heroSlide, <ShowcaseCard key="products" title="Products" items={products} />, <ShowcaseCard key="fabrics" title="Fabrics" items={fabrics} />];

    return (
        <section className={`texture-weave px-4 py-6 sm:px-6 lg:px-8 ${mode === 'dark' ? '' : ''}`}>
            <div className="mx-auto max-w-7xl">
                {/* Mobile Carousel */}
                <section
                    ref={carouselRef}
                    className="relative h-[26rem] overflow-hidden md:hidden"
                    onTouchStart={e => (touchStartX.current = e.touches[0].clientX)}
                    onTouchMove={e => (touchEndX.current = e.touches[0].clientX)}
                    onTouchEnd={handleTouchEnd}
                    aria-roledescription="carousel"
                    aria-label="Featured collections"
                >
                    <div className="flex h-full transition-transform duration-500 ease-out motion-reduce:transition-none" style={{ transform: `translateX(-${currentSlide * 100}%)` }}>
                        {slides.map((slide, i) => (
                            <div
                                key={`slide-${i + 1}`}
                                className="h-full min-w-full p-1"
                                aria-hidden={i !== currentSlide}
                                inert={i !== currentSlide}
                            >
                                {slide}
                            </div>
                        ))}
                    </div>
                    {/* Slide indicators */}
                    <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
                        {slides.map((_, i) => (
                            <button
                                key={`indicator-${i + 1}`}
                                onClick={() => {
                                    setCurrentSlide(i);
                                    pauseAutoPlay();
                                }}
                                aria-label={`Go to slide ${i + 1}`}
                                aria-current={i === currentSlide || undefined}
                                className={`h-1.5 rounded-full transition-all ${i === currentSlide ? 'w-6 bg-sindoor-500' : 'w-1.5 bg-white/60'}`}
                            />
                        ))}
                    </div>
                    <button
                        type="button"
                        onClick={() => setUserPaused(paused => !paused)}
                        aria-pressed={userPaused}
                        aria-label={userPaused ? 'Resume carousel autoplay' : 'Pause carousel autoplay'}
                        title={userPaused ? 'Resume autoplay' : 'Pause autoplay'}
                        className="absolute bottom-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-charcoal-950/55 text-xs text-white backdrop-blur-sm transition-colors hover:bg-charcoal-950/75 focus-visible:outline-2 focus-visible:outline-white"
                    >
                        {userPaused ? <FaPlay aria-hidden /> : <FaPause aria-hidden />}
                    </button>
                </section>

                {/* Desktop Layout */}
                <div className="hidden items-stretch gap-8 md:flex">
                    <div className="h-[480px] max-w-xl flex-1">{heroSlide}</div>
                    {/* Same height and edge-to-edge alignment as the hero card. */}
                    <div className="flex h-[480px] flex-1 flex-col gap-6">
                        <ShowcaseCard className="flex-1" title="Shop by Category" items={products} />
                        <ShowcaseCard className="flex-1" title="Fabrics" items={fabrics} />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;

