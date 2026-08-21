// src/components/admin/ProductStatusToggles.tsx
import React from 'react'
import { type ProductStatusProps } from '@/types/type.ts'

export const ProductStatusToggles: React.FC<ProductStatusProps> = ({
                                                                       outOfStock,
                                                                       comingSoon,
                                                                       onToggle,
                                                                   }) => (
    <div className="flex gap-6">
        {/* Out of Stock */}
        <label className="flex items-center space-x-2 bg-red-600/20 px-4 py-2 rounded-lg hover:bg-red-600/30 transition">
            <input
                type="checkbox"
                name="outOfStock"
                checked={outOfStock}
                onChange={e => onToggle('outOfStock', e.target.checked)}
                className="h-5 w-5 text-red-500 rounded focus:ring-red-400"
            />
            <span className="text-white font-medium">Out of Stock</span>
        </label>

        {/* Coming Soon */}
        <label className="flex items-center space-x-2 bg-yellow-600/20 px-4 py-2 rounded-lg hover:bg-yellow-600/30 transition">
            <input
                type="checkbox"
                name="comingSoon"
                checked={comingSoon}
                onChange={e => onToggle('comingSoon', e.target.checked)}
                className="h-5 w-5 text-yellow-500 rounded focus:ring-yellow-400"
            />
            <span className="text-white font-medium">Coming Soon</span>
        </label>
    </div>
)
