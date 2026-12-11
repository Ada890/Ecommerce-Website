import type React from 'react';
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const ScrollToTop: React.FC = () => {
    const { pathname } = useLocation();
    const lastPathnameRef = useRef(pathname);

    // On route change: reset scroll (respecting reduced motion) and move
    // focus to the new page's main landmark so keyboard/screen-reader users
    // start at the content, not at the previous page's clicked link. The
    // initial load is excluded so the skip link stays the first Tab stop.
    useEffect(() => {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        if (lastPathnameRef.current === pathname) {
            return undefined;
        }
        lastPathnameRef.current = pathname;
        document.getElementById('main-content')?.focus({ preventScroll: true });
        return undefined;
        // oxlint-disable-next-line react/exhaustive-effect-dependencies -- pathname is the trigger
    }, [pathname]);

    return null;
};

export default ScrollToTop;