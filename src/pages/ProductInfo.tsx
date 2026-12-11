import React, { useContext, useEffect, useRef, useState } from 'react';
import { getStoredUser } from '@/utility/getStoredUser';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
    FaHeart,
    FaMapMarkerAlt,
    FaPhoneAlt,
    FaRegHeart,
    FaShieldAlt,
    FaShoppingCart,
} from 'react-icons/fa';
import DummyProduct from '@assets/DummyProduct.png';
import Layout from '@components/Layout';
import MyContext from '@context/myContext';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '@redux/store';
import { addToCartAsync } from '@redux/cartSlice';
import toast from 'react-hot-toast';
import { useWishlistContext } from '@/context/WishlistContext';
import { usePageMeta } from '@/hooks/usePageMeta';
import type { Product, SizeOption } from '@/types/type';
import { productOptions } from '@constants/index.ts';
import { SUPPORT } from '@constants/constants';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Card';
import { StatusPill } from '@/components/ui/StatusPill';
import { EmptyState } from '@/components/ui/PageState';
import { formatINR } from '@/utility/format';
import { cn } from '@/utility/cn';
import { withViewTransition } from '@/utility/viewTransition';
import { useImageSize } from '@/hooks/useImageSize';
import { clampAspect } from '@/utility/imageSize';
import { breadcrumbJsonLd, productJsonLd } from '@/utility/seo';
import { recordRecentView } from '@/utility/recentViews';


const ProductInfo: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const location = useLocation();
    const { products } = useContext(MyContext);

    const dispatch = useDispatch<AppDispatch>();
    const uid = getStoredUser()?.uid ?? null;
    const { wishlist, toggleWishlist, loading: wishlistLoading } = useWishlistContext();

    // All hooks MUST run on every render (fixes rules-of-hooks crash)
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [length, setLength] = useState(1);
    const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });
    const [isZoomed, setIsZoomed] = useState(false);

    const state = (location.state ?? {}) as {
        product?: Product;
        initialSize?: SizeOption;
        initialType?: string;
    };
    const [selectedSize, setSelectedSize] = useState<SizeOption | undefined>(state.initialSize);
    const [selectedType, setSelectedType] = useState<string | undefined>(state.initialType);

    // Deep-link support: fall back to context lookup when router state is absent
    const product: Product | undefined =
        state.product && state.product.id === id ? state.product : products.find(p => p.id === id);

    usePageMeta(
        product ? `${product.title} — NavBharat Khadi` : 'Product — NavBharat Khadi',
        product?.description?.slice(0, 155) ?? 'View this handwoven khadi piece.',
        product
            ? {
                  canonicalPath: `/productInfo/${product.id ?? ''}`,
                  image: product.imageUrl?.[0],
                  type: 'product',
                  jsonLd: [
                      productJsonLd(product),
                      breadcrumbJsonLd([
                          { name: 'Home', path: '/' },
                          { name: 'All Products', path: '/allproducts' },
                          {
                              name: product.title,
                              path: `/productInfo/${product.id ?? ''}`,
                          },
                      ]),
                  ],
              }
            : { noindex: true },
    );

    // Analyze the active gallery image before the early return so hooks stay unconditional.
    const galleryUrls = product?.imageUrl?.length ? product.imageUrl : [];
    const analyzedUrl =
        galleryUrls[Math.min(selectedImageIndex, Math.max(0, galleryUrls.length - 1))] ?? null;
    const { analysis: imageAnalysis, onLoad: handleMainImageLoad } = useImageSize(analyzedUrl);
    // Match the frame to the photo (clamped) so tall/wide shots are never stretched or cropped.
    const frameAspect = imageAnalysis ? clampAspect(imageAnalysis.aspectRatio, 0.7, 1.25) : 0.8;

    // Record the visit for Recent views (once per product per mount).
    const recordedViewForRef = useRef<string | null>(null);
    useEffect(() => {
        if (!product?.id || recordedViewForRef.current === product.id) return;
        recordedViewForRef.current = product.id;
        recordRecentView(product, uid);
    }, [product, uid]);

    if (!product) {
        return (
            <Layout>
                <EmptyState
                    title="Product not found"
                    message="It may have been removed or is no longer available."
                    className="py-24"
                    action={
                        <Link to="/allproducts">
                            <Button variant="secondary">Back to products</Button>
                        </Link>
                    }
                />
            </Layout>
        );
    }

    const { sizes, types = [] } = productOptions[product.category] ?? { sizes: [] };
    const isFabric = product.category === 'Fabrics';
    const isUnavailable = product.outOfStock || product.comingSoon;

    // Legacy documents have no `options` map; treat the category defaults as available.
    const availableSizes = product.options
        ? product.options.availableSizes
        : sizes.map(size => size.primary);
    const availableTypes = product.options ? (product.options.availableTypes ?? []) : types;

    const images = product.imageUrl?.length ? product.imageUrl : [DummyProduct];
    const activeIndex = Math.min(selectedImageIndex, images.length - 1);
    const activeImage = images[activeIndex];

    const isWishlisted = product.id ? wishlist.includes(product.id) : false;
    const metrage = Number(length.toFixed(2));
    const units = isFabric ? metrage : quantity;
    const lineTotal = Math.round(product.price * units * 100) / 100;
    const showSubtotal = isFabric ? metrage !== 1 : quantity > 1;

    const missingSize = sizes.length > 0 && !selectedSize;
    const missingType = types.length > 0 && !selectedType;
    const isAddToCartDisabled = isUnavailable || missingSize || missingType;

    const selectionHint = isUnavailable
        ? 'This piece is currently unavailable.'
        : missingSize && missingType
          ? 'Select a size and type to continue.'
          : missingSize
            ? 'Select a size to continue.'
            : missingType
              ? 'Select a type to continue.'
              : null;

    const selectImage = (index: number) => {
        if (index === activeIndex) return;

        withViewTransition(() => setSelectedImageIndex(index));
    };

    const handleAddToCart = async () => {
        if (isUnavailable || !product.id) return;

        try {
            await dispatch(
                addToCartAsync({
                    productId: product.id,
                    quantity: isFabric ? metrage : quantity,
                    size: selectedSize?.primary,
                    type: selectedType,
                }),
            ).unwrap();
            toast.success('Added to cart');
            setQuantity(1);
            setLength(1);
        } catch (err) {
            toast.error(typeof err === 'string' ? err : 'Failed to add to cart');
        }
    };

    return (
        <Layout>
            <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                {/* Breadcrumb */}
                <nav aria-label="Breadcrumb" className="mb-6 text-sm text-content-muted">
                    <ol className="flex flex-wrap items-center gap-1.5">
                        <li>
                            <Link to="/" className="transition-colors hover:text-accent">
                                Home
                            </Link>
                        </li>
                        <li aria-hidden className="text-content-muted/60">
                            /
                        </li>
                        <li>
                            <Link to="/allproducts" className="transition-colors hover:text-accent">
                                Products
                            </Link>
                        </li>
                        <li aria-hidden className="text-content-muted/60">
                            /
                        </li>
                        <li
                            aria-current="page"
                            className="min-w-0 truncate font-medium text-content-strong"
                        >
                            {product.title}
                        </li>
                    </ol>
                </nav>

                <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14">
                    {/* Gallery */}
                    <section aria-label="Product images" className="lg:sticky lg:top-24 lg:self-start">
                        <div
                            className="texture-weave relative overflow-hidden rounded-card border border-line bg-surface-alt"
                            onMouseMove={e => {
                                const { left, top, width, height } =
                                    e.currentTarget.getBoundingClientRect();
                                setZoomPos({
                                    x: ((e.clientX - left) / width) * 100,
                                    y: ((e.clientY - top) / height) * 100,
                                });
                            }}
                            onMouseEnter={() => setIsZoomed(true)}
                            onMouseLeave={() => setIsZoomed(false)}
                        >
                            <img
                                src={activeImage}
                                alt={product.title}
                                width={imageAnalysis?.width ?? 800}
                                height={imageAnalysis?.height ?? 1000}
                                fetchPriority="high"
                                decoding="async"
                                onLoad={handleMainImageLoad}
                                className={cn(
                                    'product-image mx-auto block max-h-[var(--product-media-max-h)] w-full object-contain transition-transform duration-500 ease-out motion-reduce:transition-none md:cursor-zoom-in',
                                    isZoomed && 'scale-[1.65]',
                                )}
                                style={{
                                    aspectRatio: frameAspect,
                                    viewTransitionName: `product-image-${product.id}`,
                                    transformOrigin: isZoomed
                                        ? `${zoomPos.x}% ${zoomPos.y}%`
                                        : 'center center',
                                }}
                            />
                        </div>

                        {images.length > 1 && (
                            <div
                                role="group"
                                aria-label="Choose product image"
                                className="mt-3 flex gap-2.5 overflow-x-auto pb-1"
                            >
                                {images.map((img, index) => (
                                    <button
                                        type="button"
                                        key={img}
                                        aria-pressed={index === activeIndex}
                                        onClick={() => selectImage(index)}
                                        aria-label={`View image ${index + 1} of ${images.length}`}
                                        className={cn(
                                            'h-20 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-all duration-200',
                                            index === activeIndex
                                                ? 'border-indigo-dye-600 ring-2 ring-indigo-dye-200 dark:ring-indigo-dye-900'
                                                : 'border-line opacity-75 hover:opacity-100',
                                        )}
                                    >
                                        <img
                                            src={img}
                                            alt=""
                                            width={64}
                                            height={80}
                                            loading="lazy"
                                            className="h-full w-full object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}

                        {import.meta.env.DEV && imageAnalysis && (
                            <p className="mt-2 font-mono text-xs text-content-muted">
                                {imageAnalysis.label} px · {imageAnalysis.ratioLabel} ·{' '}
                                {imageAnalysis.orientation}
                                {imageAnalysis.isLowResolution && ' · low-res ⚠'}
                            </p>
                        )}
                    </section>

                    {/* Details */}
                    <div className="flex flex-col">
                        <h1 className="font-display text-3xl font-semibold leading-[1.1] tracking-tight text-content-strong text-balance sm:text-4xl">
                            {product.title}
                        </h1>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-baseline gap-x-2">
                                <span className="font-display text-3xl font-semibold tracking-tight text-content-strong">
                                    ₹{formatINR(product.price)}
                                </span>
                                {isFabric && (
                                    <span className="text-sm text-content-muted">per metre</span>
                                )}
                            </div>
                            <StatusPill product={product} />
                        </div>
                        <p className="mt-1 text-xs text-content-muted">
                            Taxes and discounts calculated at checkout.
                        </p>

                        <p className="mt-5 max-w-[62ch] text-[0.9375rem] leading-7 text-content text-pretty">
                            {product.description}
                        </p>

                        {product.tags.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-1.5">
                                {product.tags.map(tag => (
                                    <Badge key={tag} variant="outline">
                                        {tag}
                                    </Badge>
                                ))}
                            </div>
                        )}

                        <hr className="my-7 border-line" />

                        <div className="space-y-6">
                            {!isFabric && sizes.length > 0 && (
                                <div>
                                    <div className="mb-2.5 flex items-baseline justify-between gap-3">
                                        <h2
                                            id="size-label"
                                            className="text-sm font-medium text-content-muted"
                                        >
                                            Size
                                        </h2>
                                        <span className="text-sm font-semibold text-content-strong">
                                            {selectedSize ? selectedSize.primary : 'Select one'}
                                        </span>
                                    </div>
                                    <div
                                        role="group"
                                        aria-labelledby="size-label"
                                        className="flex flex-wrap gap-2"
                                    >
                                        {sizes.map(size => {
                                            const isAvailable = availableSizes.includes(
                                                size.primary,
                                            );
                                            const isActive = selectedSize?.primary === size.primary;
                                            return (
                                                <button
                                                    type="button"
                                                    key={size.primary}
                                                    onClick={() => isAvailable && setSelectedSize(size)}
                                                    disabled={isUnavailable || !isAvailable}
                                                    aria-pressed={isActive}
                                                    className={cn(
                                                        'min-w-14 rounded-xl border px-3 py-2.5 text-sm transition-all',
                                                        !isAvailable
                                                            ? 'cursor-not-allowed border-line bg-surface-alt text-content-muted opacity-50 line-through'
                                                            : isActive
                                                              ? 'border-indigo-dye-700 bg-indigo-dye-700 text-white shadow-sm dark:border-indigo-dye-500 dark:bg-indigo-dye-500 dark:text-charcoal-950'
                                                              : 'border-line bg-surface-raised text-content-strong hover:border-indigo-dye-400',
                                                    )}
                                                >
                                                    <span className="font-medium">{size.primary}</span>
                                                    {size.secondary && (
                                                        <span
                                                            className={cn(
                                                                'block text-xs',
                                                                isActive
                                                                    ? 'text-white/75 dark:text-charcoal-950/70'
                                                                    : 'text-content-muted',
                                                            )}
                                                        >
                                                            {size.secondary}
                                                        </span>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {!isFabric && types.length > 0 && (
                                <div>
                                    <div className="mb-2.5 flex items-baseline justify-between gap-3">
                                        <h2
                                            id="type-label"
                                            className="text-sm font-medium text-content-muted"
                                        >
                                            Type
                                        </h2>
                                        <span className="text-sm font-semibold text-content-strong">
                                            {selectedType ?? 'Select one'}
                                        </span>
                                    </div>
                                    <div
                                        role="group"
                                        aria-labelledby="type-label"
                                        className="flex flex-wrap gap-2"
                                    >
                                        {types.map(type => {
                                            const isAvailable = availableTypes.includes(type);
                                            const isActive = selectedType === type;
                                            return (
                                                <button
                                                    type="button"
                                                    key={type}
                                                    onClick={() => isAvailable && setSelectedType(type)}
                                                    disabled={isUnavailable || !isAvailable}
                                                    aria-pressed={isActive}
                                                    className={cn(
                                                        'rounded-xl border px-3.5 py-2.5 text-sm transition-all',
                                                        !isAvailable
                                                            ? 'cursor-not-allowed border-line bg-surface-alt text-content-muted opacity-50 line-through'
                                                            : isActive
                                                              ? 'border-indigo-dye-700 bg-indigo-dye-700 text-white shadow-sm dark:border-indigo-dye-500 dark:bg-indigo-dye-500 dark:text-charcoal-950'
                                                              : 'border-line bg-surface-raised text-content-strong hover:border-indigo-dye-400',
                                                    )}
                                                >
                                                    {type}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {isFabric ? (
                                <div>
                                    <div className="mb-2.5 flex items-baseline justify-between gap-3">
                                        <label
                                            htmlFor="fabric-length"
                                            className="text-sm font-semibold text-content-strong"
                                        >
                                            Length
                                        </label>
                                        <output
                                            htmlFor="fabric-length"
                                            className="text-sm font-semibold text-content-strong"
                                        >
                                            {metrage} m
                                        </output>
                                    </div>
                                    <input
                                        id="fabric-length"
                                        type="range"
                                        min={1}
                                        max={30}
                                        step={0.25}
                                        value={length}
                                        onChange={e => setLength(Number(e.target.value))}
                                        disabled={isUnavailable}
                                        className="w-full accent-[var(--accent)]"
                                    />
                                    <div className="mt-1.5 flex justify-between text-xs text-content-muted">
                                        <span>Minimum 1 m</span>
                                        <span>Sold by the metre</span>
                                    </div>
                                </div>
                            ) : (
                                <div>
                                    <div className="mb-2.5 flex items-baseline justify-between gap-3">
                                        <h2 className="text-sm font-semibold text-content-strong">
                                            Quantity
                                        </h2>
                                        <span className="text-sm text-content-muted">
                                            ₹{formatINR(lineTotal)} total
                                        </span>
                                    </div>
                                    <div className="inline-flex items-stretch overflow-hidden rounded-xl border border-line bg-surface-raised">
                                        <button
                                            type="button"
                                            onClick={() => setQuantity(value => Math.max(1, value - 1))}
                                            disabled={isUnavailable || quantity <= 1}
                                            aria-label="Decrease quantity"
                                            className="px-4 py-2.5 text-content-strong transition-colors hover:bg-surface-alt disabled:opacity-40"
                                        >
                                            &minus;
                                        </button>
                                        <output
                                            aria-live="polite"
                                            className="min-w-12 border-x border-line px-4 py-2.5 text-center text-sm font-semibold text-content-strong"
                                        >
                                            {quantity}
                                        </output>
                                        <button
                                            type="button"
                                            onClick={() => setQuantity(value => value + 1)}
                                            disabled={isUnavailable}
                                            aria-label="Increase quantity"
                                            className="px-4 py-2.5 text-content-strong transition-colors hover:bg-surface-alt disabled:opacity-40"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Buy box */}
                        <div className="mt-8 border-t border-line pt-6">
                            {showSubtotal && (
                                <div className="mb-3 flex items-baseline justify-between text-sm">
                                    <span className="text-content-muted">
                                        Subtotal · {isFabric ? `${metrage} m` : `${quantity} items`}
                                    </span>
                                    <span className="font-semibold text-content-strong">
                                        ₹{formatINR(lineTotal)}
                                    </span>
                                </div>
                            )}

                            <div className="flex items-stretch gap-3">
                                <Button
                                    size="lg"
                                    className="flex-1"
                                    onClick={handleAddToCart}
                                    disabled={isAddToCartDisabled}
                                >
                                    <FaShoppingCart aria-hidden />
                                    Add to cart
                                </Button>
                                <Button
                                    variant="secondary"
                                    size="lg"
                                    aria-pressed={isWishlisted}
                                    aria-label={
                                        isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'
                                    }
                                    disabled={wishlistLoading}
                                    onClick={() => {
                                        if (product.id) void toggleWishlist(product.id);
                                    }}
                                    className="px-4"
                                >
                                    {isWishlisted ? (
                                        <FaHeart className="text-red-500" aria-hidden />
                                    ) : (
                                        <FaRegHeart aria-hidden />
                                    )}
                                    <span className="hidden sm:inline">
                                        {isWishlisted ? 'Saved' : 'Save'}
                                    </span>
                                </Button>
                            </div>

                            {selectionHint && (
                                <p className="mt-2 text-xs text-content-muted">{selectionHint}</p>
                            )}
                        </div>

                        <ul className="mt-6 space-y-2.5 border-t border-line pt-5 text-sm text-content-muted">
                            <li className="flex items-start gap-2.5">
                                <FaShieldAlt
                                    aria-hidden
                                    className="mt-0.5 shrink-0 text-accent"
                                />
                                <span>Secure checkout via Razorpay</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <FaMapMarkerAlt
                                    aria-hidden
                                    className="mt-0.5 shrink-0 text-accent"
                                />
                                <span>Handwoven in Mudhol, Karnataka</span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <FaPhoneAlt aria-hidden className="mt-0.5 shrink-0 text-accent" />
                                <span>
                                    Need help?{' '}
                                    <a
                                        href={`tel:${SUPPORT.phone.replace(/\s/g, '')}`}
                                        className="font-medium text-accent hover:underline"
                                    >
                                        {SUPPORT.phone}
                                    </a>
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default ProductInfo;