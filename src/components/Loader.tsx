import React from 'react';
import { cn } from '@/utility/cn';

export interface LoaderProps {
    /** Visible status text; also used as the live-region label. */
    label?: string;
    /** Stretch to the viewport height for route-level Suspense fallbacks. */
    fullScreen?: boolean;
    className?: string;
}

/**
 * Branded loading state: a rotating indigo-dye thread ring with a sindoor
 * orbit dot travelling around it. Inline by default so it can sit inside
 * page layouts; `fullScreen` is only for the app-level route fallback.
 */
const Loader: React.FC<LoaderProps> = ({
    label = 'Loading',
    fullScreen = false,
    className,
}) => (
    <output
        aria-live="polite"
        aria-label={label}
        className={cn(
            'flex items-center justify-center px-4',
            fullScreen ? 'min-h-dvh w-full bg-surface py-16' : 'py-10',
            className,
        )}
    >
        <span className="flex animate-fade-up flex-col items-center gap-4 motion-reduce:animate-none">
            <span aria-hidden="true" className="relative flex h-16 w-16 items-center justify-center">
                <span className="absolute inset-0 rounded-full border-2 border-line" />
                <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-r-accent/30 border-t-accent motion-reduce:animate-none">
                    <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-highlight shadow-sm" />
                </span>
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-highlight motion-reduce:animate-none" />
            </span>

            <span className="text-sm font-medium text-content-muted">
                {label}
                <span aria-hidden="true">
                    <span className="loader-dot inline-block [animation-delay:0ms]">.</span>
                    <span className="loader-dot inline-block [animation-delay:150ms]">.</span>
                    <span className="loader-dot inline-block [animation-delay:300ms]">.</span>
                </span>
            </span>
        </span>
    </output>
);

export default Loader;