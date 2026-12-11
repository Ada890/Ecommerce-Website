import React from 'react';
import { Link } from 'react-router-dom';
import { FaHeart, FaRegHeart, FaShoppingCart } from 'react-icons/fa';
import DummyProduct from '@assets/DummyProduct.png';
import { type ProductCardProps } from '@/types/type';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '@redux/store';
import { addToCartAsync } from '@redux/cartSlice';
import toast from 'react-hot-toast';
import { productOptions } from '@constants/index.ts';
import { Badge } from '@/components/ui/Card';
import { ProductImage } from '@/components/ui/ProductImage';
import { formatINR } from '@/utility/format';
import { useWishlistContext } from '@/context/WishlistContext';

/**
 * Catalogue card. The product link and the wishlist/cart actions are siblings
 * (never nested interactives), so keyboard and screen-reader users get a
 * clean link followed by two clearly named buttons.
 */
export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
    const dispatch = useDispatch<AppDispatch>();
    const { wishlist, toggleWishlist } = useWishlistContext();
    const isWishlisted = product.id ? wishlist.includes(product.id) : false;
    const isUnavailable = product.outOfStock || product.comingSoon;

    const imageUrl = product.imageUrl?.[0] || DummyProduct;

    const { sizes: allSizes, types: allTypes } =
        productOptions[product.category] || { sizes: [], types: [] };
    const availableSizes = product.options?.availableSizes || [];
    const availableTypes = product.options?.availableTypes || [];

    const firstSize = allSizes.find(s => availableSizes.includes(s.primary));
    const firstType = allTypes?.find(t => availableTypes.includes(t));

    const handleAddToCart = async () => {
        if (isUnavailable) return;
        if (!product.id) {
            toast.error('Invalid product ID');
            return;
        }
        try {
            await dispatch(
                addToCartAsync({
                    productId: product.id,
                    quantity: 1,
                    size: firstSize?.primary,
                    type: firstType,
                }),
            ).unwrap();
            toast.success('Added to cart');
        } catch (err) {
            toast.error((err as string) || 'Failed to add to cart');
        }
    };

    const handleToggle = () => {
        if (product.id) void toggleWishlist(product.id);
    };

    /**
     * Names the thumbnail right before navigating so the browser morphs it into
     * the detail gallery image. The name is only set during navigation, so
     * filter view transitions can still snapshot the whole grid.
     */
    const handleNavigate = (event: React.MouseEvent<HTMLAnchorElement>) => {
        if (!product.id || typeof document.startViewTransition !== 'function') return;
        const image = event.currentTarget.querySelector('img');
        if (image) image.style.viewTransitionName = `product-image-${product.id}`;
    };

    return (
        <article className="group relative flex flex-row items-stretch overflow-hidden rounded-card border border-line bg-surface-raised shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover md:flex-col">
            <Link
                to={`/productInfo/${product.id}`}
                state={{
                    product,
                    initialSize: firstSize,
                    initialType: firstType,
                }}
                viewTransition
                onClick={handleNavigate}
                aria-label={`View ${product.title}`}
                className="flex min-w-0 flex-1 flex-row items-stretch rounded-card focus-visible:outline-offset-[-2px] md:flex-col"
            >
                {/* Product image */}
                <div className="relative aspect-square w-1/3 shrink-0 overflow-hidden bg-khadi-100 dark:bg-charcoal-900 md:aspect-[4/5] md:w-full">
                    <ProductImage src={imageUrl} alt="" showSizeBadge />
                    {isUnavailable && (
                        <div className="absolute inset-0 flex items-center justify-center bg-charcoal-950/45 backdrop-blur-[2px]">
                            <span
                                className={`rounded-lg px-3 py-1 text-xs font-bold uppercase tracking-wider text-white dark:text-charcoal-950 ${
                                    product.outOfStock ? 'bg-danger' : 'bg-warning'
                                }`}
                            >
                                {product.outOfStock ? 'Out of Stock' : 'Coming Soon'}
                            </span>
                        </div>
                    )}
                </div>

                {/* Details */}
                <div className="flex w-2/3 flex-1 flex-col justify-between p-4 md:w-full md:pb-5 md:pr-28">
                    <div>
                        <h2 className="truncate font-display text-base font-semibold text-content-strong">
                            {product.title}
                        </h2>
                        <p className="mt-1 line-clamp-1 text-sm text-content-muted">
                            {product.description}
                        </p>
                    </div>

                    {(firstSize || firstType) && (
                        <div className="mt-1.5 space-y-0.5 text-sm text-content-muted">
                            {firstSize && (
                                <p>
                                    <span className="font-medium">Size:</span> {firstSize.primary}
                                </p>
                            )}
                            {firstType && (
                                <p>
                                    <span className="font-medium">Type:</span> {firstType}
                                </p>
                            )}
                        </div>
                    )}

                    <div className="mt-3">
                        <span className="text-xl font-bold tracking-tight text-content-strong">
                            {formatINR(product.price)}
                        </span>
                    </div>

                    {product.tags?.length > 0 && (
                        <div className="mt-2 hidden flex-wrap gap-1 md:flex">
                            {product.tags.slice(0, 2).map(tag => (
                                <Badge key={tag}>{tag}</Badge>
                            ))}
                        </div>
                    )}
                </div>
            </Link>

            {/* Actions — siblings of the link, never nested inside it. */}
            <div className="flex shrink-0 flex-col items-center justify-center gap-2 p-2 md:absolute md:bottom-4 md:right-4 md:p-0">
                <button
                    type="button"
                    onClick={handleToggle}
                    aria-label={`${isWishlisted ? 'Remove' : 'Add'} ${product.title} ${isWishlisted ? 'from' : 'to'} wishlist`}
                    aria-pressed={isWishlisted}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-raised/80 shadow-sm backdrop-blur-sm transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-accent"
                >
                    {isWishlisted ? (
                        <FaHeart className="text-danger" aria-hidden />
                    ) : (
                        <FaRegHeart className="text-content-muted" aria-hidden />
                    )}
                </button>
                <button
                    type="button"
                    onClick={() => void handleAddToCart()}
                    disabled={isUnavailable}
                    aria-label={`Add ${product.title} to cart`}
                    className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-sm transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-accent ${
                        isUnavailable
                            ? 'cursor-not-allowed bg-khadi-200 text-khadi-400 dark:bg-charcoal-900 dark:text-khadi-700'
                            : 'bg-indigo-dye-700 text-white hover:bg-indigo-dye-800 dark:bg-indigo-dye-500 dark:hover:bg-indigo-dye-400 dark:text-charcoal-950'
                    }`}
                >
                    <FaShoppingCart aria-hidden />
                </button>
            </div>
        </article>
    );
};