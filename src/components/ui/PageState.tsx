import React, { useMemo } from 'react';
import { cn } from '@/utility/cn';
import { Button } from '@/components/ui/Button';

const skeletonCardClass =
    'overflow-hidden rounded-card border border-line bg-surface-raised shadow-card';

/** Uniform product-grid loading skeleton used by Home, Category and Catalogue. */
export const ProductGridSkeleton: React.FC<{ count?: number; className?: string }> = ({
    count = 8,
    className,
}) => {
    const keys = useMemo(
        () => Array.from({ length: count }, () => crypto.randomUUID()),
        [count],
    );
    return (
    <div
        aria-busy="true"
        aria-label="Loading products"
        className={cn('grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4', className)}
    >
        {keys.map(key => (
            <div key={key} className={skeletonCardClass}>
                <div className="aspect-square w-full animate-pulse bg-khadi-100 motion-reduce:animate-none dark:bg-charcoal-900 md:aspect-[4/3]" />
                <div className="space-y-2 p-4">
                    <div className="h-4 w-3/4 animate-pulse rounded bg-khadi-200 motion-reduce:animate-none dark:bg-charcoal-800" />
                    <div className="h-3 w-full animate-pulse rounded bg-khadi-100 motion-reduce:animate-none dark:bg-charcoal-900" />
                    <div className="h-5 w-20 animate-pulse rounded bg-khadi-200 motion-reduce:animate-none dark:bg-charcoal-800" />
                </div>
            </div>
        ))}
    </div>
    );
};

export interface PageStateProps {
    icon?: React.ReactNode;
    title: string;
    message?: string;
    action?: React.ReactNode;
    className?: string;
}

/** Centred empty state — shared by catalogue, category, cart, wishlist, orders. */
export const EmptyState: React.FC<PageStateProps> = ({ icon, title, message, action, className }) => (
    <div className={cn('flex flex-col items-center justify-center px-4 py-16 text-center', className)}>
        {icon}
        <h2 className="font-display text-xl font-semibold text-content-strong sm:text-2xl">{title}</h2>
        {message && <p className="mt-2 max-w-md text-sm leading-6 text-content-muted">{message}</p>}
        {action && <div className="mt-5">{action}</div>}
    </div>
);

/** Centred load-error state with an optional retry action. */
export const ErrorState: React.FC<
    PageStateProps & { onRetry?: () => void; retryLabel?: string }
> = ({ icon, title, message, action, onRetry, retryLabel = 'Try again', className }) => (
    <div role="alert" className={cn('flex flex-col items-center justify-center px-4 py-16 text-center', className)}>
        {icon}
        <h2 className="font-display text-xl font-semibold text-content-strong sm:text-2xl">{title}</h2>
        {message && <p className="mt-2 max-w-md text-sm leading-6 text-content-muted">{message}</p>}
        {(action || onRetry) && (
            <div className="mt-5">
                {action ?? (
                    <Button onClick={onRetry}>{retryLabel}</Button>
                )}
            </div>
        )}
    </div>
);