import { useEffect, useState } from 'react';
import { withViewTransition } from '@/utility/viewTransition';

interface DebounceOptions {
    /** Animate the commit with a View Transition (useful for filter results). */
    animate?: boolean;
}

/**
 * Returns `value` only after it has stopped changing for `delay` ms.
 * Useful for range sliders / search boxes where every keystroke or drag
 * event shouldn't trigger expensive filtering or network work.
 */
export function useDebouncedValue<T>(value: T, delay = 200, options?: DebounceOptions): T {
    const [debounced, setDebounced] = useState(value);
    const animate = options?.animate ?? false;

    useEffect(() => {
        const timer = setTimeout(() => {
            if (animate) {
                withViewTransition(() => setDebounced(value));
            } else {
                setDebounced(value);
            }
        }, delay);
        return () => clearTimeout(timer);
    }, [animate, delay, value]);

    return debounced;
}