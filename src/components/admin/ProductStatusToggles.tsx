import React from 'react';
import type { ProductStatusProps } from '@/types/type';

export const ProductStatusToggles: React.FC<ProductStatusProps> = ({
    outOfStock,
    comingSoon,
    onToggle,
}) => (
    <div className="flex flex-wrap gap-4">
        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-surface-alt px-4 py-2.5 text-sm font-medium text-content-strong transition-colors hover:bg-surface">
            <input
                type="checkbox"
                name="outOfStock"
                checked={outOfStock}
                onChange={e => onToggle('outOfStock', e.target.checked)}
                className="h-4 w-4 accent-red-600"
            />
            <span>Out of Stock</span>
        </label>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-surface-alt px-4 py-2.5 text-sm font-medium text-content-strong transition-colors hover:bg-surface">
            <input
                type="checkbox"
                name="comingSoon"
                checked={comingSoon}
                onChange={e => onToggle('comingSoon', e.target.checked)}
                className="h-4 w-4 accent-sindoor-600"
            />
            <span>Coming Soon</span>
        </label>
    </div>
);