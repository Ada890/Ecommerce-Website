import { flushSync } from 'react-dom';

const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Runs a state update inside a same-document View Transition so the browser can
 * crossfade the changed region instead of snapping. Falls back to a plain update
 * when the API is unavailable (older browsers) or the user asked for reduced motion.
 */
export function withViewTransition(update: () => void): void {
    if (typeof document.startViewTransition !== 'function' || prefersReducedMotion()) {
        update();
        return;
    }

    document.startViewTransition(() => {
        // React 19: flush the commit synchronously so the new snapshot is captured.
        flushSync(update);
    });
}

export interface RevealOrigin {
    /** Viewport coordinates the reveal grows from, usually the toggle button. */
    x: number;
    y: number;
}

/**
 * Switches the theme with a whole-page circular reveal that grows from the
 * toggle. The radius follows a logarithmic curve, so the page repaints quickly
 * at the start and eases out over the rest of the screen.
 */
export function withThemeReveal(update: () => void, origin?: RevealOrigin): void {
    if (typeof document.startViewTransition !== 'function' || prefersReducedMotion() || !origin) {
        update();
        return;
    }

    const { x, y } = origin;
    const transition = document.startViewTransition(() => {
        flushSync(update);
    });

    transition.ready
        .then(() => {
            const maxRadius = Math.hypot(
                Math.max(x, window.innerWidth - x),
                Math.max(y, window.innerHeight - y),
            );

            // r(t) = maxR * ln(1 + k·t) / ln(1 + k)
            const STEPS = 28;
            const K = 9;
            const denominator = Math.log1p(K);
            const frames = Array.from({ length: STEPS + 1 }, (_, index) => {
                const t = index / STEPS;
                const radius = (maxRadius * Math.log1p(K * t)) / denominator;
                return {
                    clipPath: `circle(${radius.toFixed(1)}px at ${x}px ${y}px)`,
                    offset: t,
                };
            });

            document.documentElement.animate(frames, {
                duration: 620,
                easing: 'linear',
                fill: 'both',
                pseudoElement: '::view-transition-new(root)',
            });
        })
        .catch(() => {
            /* The transition was skipped; the theme still switched. */
        });
}