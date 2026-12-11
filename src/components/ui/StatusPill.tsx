import React from 'react';
import { cn } from '@/utility/cn';
import type { Product } from '@/types/type';

/**
 * Stock status with text + dot, so meaning is never carried by colour alone.
 * Colours come from the semantic success/warning/danger tokens.
 */
export const StatusPill: React.FC<{ product: Pick<Product, 'outOfStock' | 'comingSoon'>; className?: string }> = ({
    product,
    className,
}) => {
    if (product.outOfStock) {
        return (
            <span className={cn('inline-flex items-center gap-1.5 rounded-full bg-danger/10 px-2.5 py-1 text-xs font-semibold text-danger', className)}>
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-danger" />
                Out of stock
            </span>
        );
    }
    if (product.comingSoon) {
        return (
            <span className={cn('inline-flex items-center gap-1.5 rounded-full bg-warning/10 px-2.5 py-1 text-xs font-semibold text-warning', className)}>
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-warning" />
                Coming soon
            </span>
        );
    }
    return (
        <span className={cn('inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-xs font-semibold text-success', className)}>
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-success" />
            In stock
        </span>
    );
};