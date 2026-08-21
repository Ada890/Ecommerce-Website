import React from 'react';
import { getStoredUser } from '@/utility/getStoredUser';
import { Link } from 'react-router-dom';
import { FaHeart, FaRegHeart, FaShoppingCart } from 'react-icons/fa';
import DummyProduct from '@assets/DummyProduct.png';
import { type ProductCardProps } from '@/types/type';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '@redux/store';
import { addToCartAsync } from '@redux/cartSlice';
import toast from 'react-hot-toast';
import { useWishlist } from '@hooks/useWishlist';
import {productOptions} from "@constants/index.ts";
import { Badge } from '@/components/ui/Card';

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
    const dispatch = useDispatch<AppDispatch>();

    const uid = getStoredUser()?.uid ?? null;
    const { wishlist, toggleWishlist } = useWishlist(uid);
    const isWishlisted = product.id ? wishlist.includes(product.id) : false;
    const isUnavailable = product.outOfStock || product.comingSoon;

    const { sizes: allSizes, types: allTypes } = productOptions[product.category] || { sizes: [], types: [] };
    const availableSizes  = product.options?.availableSizes  || [];
    const availableTypes  = product.options?.availableTypes  || [];

    const firstSize = allSizes.find(s => availableSizes.includes(s.primary));
    const firstType = allTypes?.find(t => availableTypes.includes(t));

    const handleAddToCart = async (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();

        if (isUnavailable) {
            return;
        }

        if (!product.id) {
            return toast.error('Invalid product ID');
        }

        try {
            await dispatch(addToCartAsync({
                productId: product.id,
                quantity: 1,
                size: firstSize?.primary,
                type: firstType,
            })).unwrap();

            toast.success('Added to cart');
        } catch (err) {
            toast.error((err as string) || 'Failed to add to cart');
        }
    };

    const handleToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (product.id) toggleWishlist(product.id);
    };

    return (
        <Link
            to={`/productInfo/${product.id}`}
            state={{
                product,
                initialSize: firstSize,
                initialType: firstType
            }}
            className="group relative flex flex-row items-stretch overflow-hidden rounded-card border border-line bg-surface-raised shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover md:flex-col"
        >
            {/* Product Image Container */}
            <div className="relative aspect-square w-1/3 shrink-0 overflow-hidden bg-khadi-100 dark:bg-charcoal-900 md:w-full">
                <img
                    src={product.imageUrl?.[0] || DummyProduct}
                    alt={product.title}
                    loading="lazy"
                    className="h-full w-full object-contain object-center transition-transform duration-500 group-hover:scale-105"
                />
                {isUnavailable && (
                    <div className="absolute inset-0 flex items-center justify-center bg-charcoal-950/45 backdrop-blur-[2px]">
                        <span className={`rounded-lg px-3 py-1 text-xs font-bold uppercase tracking-wider text-white ${product.outOfStock ? 'bg-red-700/90' : 'bg-yellow-600/90'}`}>
                            {product.outOfStock ? 'Out of Stock' : 'Coming Soon'}
                        </span>
                    </div>
                )}
            </div>

            {/* Details + Actions */}
            <div className="flex w-2/3 flex-1 flex-col justify-between p-4 md:w-full">
                <div>
                    <h2 className="truncate font-display text-base font-semibold text-content-strong">
                        {product.title}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-sm text-content-muted">
                        {product.description}
                    </p>
                </div>

                {(firstSize || firstType) && (
                    <div className="mt-1.5 space-y-0.5 text-sm text-content-muted">
                        {firstSize && <p><span className="font-medium">Size:</span> {firstSize.primary}</p>}
                        {firstType && <p><span className="font-medium">Type:</span> {firstType}</p>}
                    </div>
                )}

                {/* Price + Wishlist / Cart Buttons */}
                <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="text-xl font-bold tracking-tight text-content-strong">
                        ₹{product.price.toLocaleString('en-IN')}
                    </span>
                    <div className="flex items-center gap-1">
                        <button
                            onClick={handleToggle}
                            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                            aria-pressed={isWishlisted}
                            className="rounded-full p-2 transition-colors hover:bg-red-50 dark:hover:bg-red-950/50"
                        >
                            {isWishlisted ? (
                                <FaHeart className="text-red-500" />
                            ) : (
                                <FaRegHeart className="text-content-muted" />
                            )}
                        </button>
                        <button
                            onClick={handleAddToCart}
                            disabled={isUnavailable}
                            aria-label={`Add ${product.title} to cart`}
                            className={`
                                flex items-center justify-center rounded-xl p-2.5 transition-all active:scale-95
                                ${isUnavailable
                                    ? 'cursor-not-allowed bg-khadi-200 text-khadi-400 dark:bg-charcoal-900 dark:text-khadi-700'
                                    : 'bg-indigo-dye-700 text-white shadow-sm hover:bg-indigo-dye-800 dark:bg-indigo-dye-500 dark:hover:bg-indigo-dye-400 dark:text-charcoal-950'
                                }
                            `}
                        >
                            <FaShoppingCart />
                        </button>
                    </div>
                </div>

                {product.tags?.length > 0 && (
                    <div className="mt-2 hidden flex-wrap gap-1 md:flex">
                        {product.tags.slice(0, 2).map((tag, idx) => (
                            <Badge key={idx}>{tag}</Badge>
                        ))}
                    </div>
                )}
            </div>
        </Link>
    );
};

export default ProductCard;


