import React, {useState, useContext} from 'react';
import { getStoredUser } from '@/utility/getStoredUser';
import { useParams, Link, useLocation } from 'react-router-dom';
import { FaShoppingCart, FaHeart, FaRegHeart } from 'react-icons/fa';
import DummyProduct from '@assets/DummyProduct.png';
import Layout from '@components/Layout';
import MyContext from '@context/myContext';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '@redux/store';
import { addToCartAsync } from '@redux/cartSlice';
import toast from 'react-hot-toast';
import { useWishlist } from '@hooks/useWishlist';
import type { Product, SizeOption } from '@/types/type';
import { productOptions } from '@constants/index.ts';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Card';

const ProductInfo: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const location = useLocation();
    const { products } = useContext(MyContext);

    const dispatch = useDispatch<AppDispatch>();
    const uid = getStoredUser()?.uid ?? null;
    const { wishlist, toggleWishlist, loading: wishlistLoading } = useWishlist(uid);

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

    if (!product) {
        return (
            <Layout>
                <div className="flex flex-col items-center justify-center px-4 py-24 text-center">
                    <p className="font-display text-xl font-semibold text-content-strong">Product not found</p>
                    <p className="mt-2 text-content-muted">It may have been removed or is no longer available.</p>
                    <Link to="/allproducts" className="mt-6">
                        <Button variant="secondary">Back to Products</Button>
                    </Link>
                </div>
            </Layout>
        );
    }

    const { sizes = [], types = [] } = productOptions[product.category] ?? {};
    const isUnavailable = product.outOfStock || product.comingSoon;
    const isAddToCartDisabled = isUnavailable
        || (sizes.length > 0 && !selectedSize)
        || (types.length > 0 && !selectedType);
    const isWishlisted = product.id ? wishlist.includes(product.id) : false;

    const images = product.imageUrl?.length ? product.imageUrl : [DummyProduct];
    const activeImage = images[Math.min(selectedImageIndex, images.length - 1)];

    const decreaseQuantity = () => setQuantity(q => Math.max(1, q - 1));
    const increaseQuantity = () => setQuantity(q => q + 1);

    const handleAddToCart = async () => {
        if (isUnavailable || !product.id) return;
        const payload = {
            productId: product.id,
            quantity: product.category === 'Fabrics' ? length : quantity,
            size: selectedSize?.primary,
            type: selectedType,
        };

        try {
            await dispatch(addToCartAsync(payload)).unwrap();
            toast.success('Added to cart');
            setQuantity(1);
            setLength(1);
        } catch (err) {
            toast.error((err as string) || 'Failed to add to cart');
        }
    };

    const perMeterPrice = product.price;
    const totalFabricPrice = (perMeterPrice * length).toLocaleString('en-IN');
    const totalStandardPrice = (product.price * quantity).toLocaleString('en-IN');

    return (
        <Layout>
            <div className="mx-auto max-w-5xl p-4 sm:p-8">
                {/* Breadcrumb */}
                <nav aria-label="Breadcrumb" className="mb-4 text-sm text-content-muted">
                    <ol className="flex items-center gap-1.5">
                        <li><Link to="/" className="hover:text-accent hover:underline">Home</Link></li>
                        <li aria-hidden>/</li>
                        <li><Link to="/allproducts" className="hover:text-accent hover:underline">Products</Link></li>
                        <li aria-hidden>/</li>
                        <li aria-current="page" className="truncate font-medium text-content-strong">{product.title}</li>
                    </ol>
                </nav>

                <div className="rounded-card border border-line bg-surface-raised shadow-card">
                    <div className="flex flex-col justify-between gap-8 p-4 sm:p-8 md:flex-row">
                        {/* Gallery */}
                        <div className="flex flex-col items-center md:w-[48%]">
                            <div
                                className="relative w-full cursor-zoom-in overflow-hidden rounded-card border border-line bg-khadi-100 dark:bg-charcoal-900"
                                onMouseMove={e => {
                                    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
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
                                    fetchPriority="high"
                                    className={`h-96 w-full object-cover transition-transform duration-300 ${isZoomed ? 'scale-150' : 'scale-100'}`}
                                    style={{ transformOrigin: isZoomed ? `${zoomPos.x}% ${zoomPos.y}%` : 'center center' }}
                                />
                                <button
                                    onClick={() => product.id && toggleWishlist(product.id)}
                                    disabled={wishlistLoading}
                                    aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                                    className="absolute bottom-3 right-3 rounded-full bg-white p-2.5 shadow-md transition-transform hover:scale-110 disabled:opacity-50 dark:bg-charcoal-800"
                                >
                                    {isWishlisted ? <FaHeart className="text-red-500" /> : <FaRegHeart className="text-content-muted" />}
                                </button>
                            </div>
                            {images.length > 1 && (
                                <div className="mt-4 flex justify-center space-x-2 overflow-x-auto" role="listbox" aria-label="Product images">
                                    {images.map((img, idx) => (
                                        <button
                                            key={idx}
                                            role="option"
                                            aria-selected={selectedImageIndex === idx}
                                            onClick={() => setSelectedImageIndex(idx)}
                                            aria-label={`View image ${idx + 1}`}
                                            className={`shrink-0 overflow-hidden rounded-lg border-2 transition-all ${selectedImageIndex === idx ? 'border-indigo-dye-600 ring-2 ring-indigo-dye-300' : 'border-line hover:border-khadi-400'}`}
                                        >
                                            <img src={img} alt="" className="h-16 w-16 object-cover" />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Details */}
                        <div className="flex flex-col justify-between md:w-[48%]">
                            <div>
                                <h1 className="font-display text-3xl font-bold tracking-tight text-content-strong">{product.title}</h1>
                                <p className="mt-3 leading-relaxed text-content">{product.description}</p>

                                {product.tags?.length > 0 && (
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {product.tags.map((tag, i) => (
                                            <Badge key={i}>{tag}</Badge>
                                        ))}
                                    </div>
                                )}

                                {product.category === 'Fabrics' ? (
                                    <div className="mt-8">
                                        <label htmlFor="fabric-length" className="mb-2 block text-sm font-semibold text-content-strong">
                                            Length: {length.toFixed(2)} m
                                        </label>
                                        <input
                                            id="fabric-length"
                                            type="range"
                                            min="1"
                                            max="30"
                                            step="0.25"
                                            value={length}
                                            onChange={e => setLength(parseFloat(e.target.value))}
                                            className="w-full accent-indigo-dye-600"
                                            disabled={isUnavailable}
                                        />
                                        <p className="mt-1.5 text-sm text-content-muted">
                                            ₹{perMeterPrice.toLocaleString('en-IN')} per metre
                                        </p>
                                    </div>
                                ) : (
                                    <div className="mt-8 space-y-5">
                                        {sizes.length > 0 && (
                                            <div>
                                                <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-content-muted">Size</h2>
                                                <div className="flex flex-wrap gap-2">
                                                    {sizes.map(s => {
                                                        const isAvailable = product.options?.availableSizes.includes(s.primary);
                                                        const isActive = selectedSize?.primary === s.primary;
                                                        return (
                                                            <button
                                                                key={s.primary}
                                                                onClick={() => isAvailable && setSelectedSize(s)}
                                                                disabled={isUnavailable || !isAvailable}
                                                                aria-pressed={isActive}
                                                                className={[
                                                                    'min-w-[3rem] rounded-xl border px-3 py-2 text-sm transition-all',
                                                                    !isAvailable
                                                                        ? 'cursor-not-allowed border-line bg-surface-alt text-content-muted opacity-50 line-through'
                                                                        : isActive
                                                                            ? 'border-indigo-dye-700 bg-indigo-dye-700 text-white shadow-sm dark:bg-indigo-dye-500 dark:text-charcoal-950'
                                                                            : 'border-line bg-surface-raised text-content-strong hover:border-indigo-dye-400',
                                                                ].join(' ')}
                                                            >
                                                                <span className="font-medium">{s.primary}</span>
                                                                {s.secondary && (
                                                                    <span className={`block text-xs ${isActive ? 'text-white/70' : 'text-content-muted'}`}>
                                                                        {s.secondary}
                                                                    </span>
                                                                )}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}

                                        {types.length > 0 && (
                                            <div>
                                                <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-content-muted">Type</h2>
                                                <div className="flex flex-wrap gap-2">
                                                    {types.map(t => {
                                                        const isAvailable = product.options?.availableTypes?.includes(t);
                                                        const isActive = selectedType === t;
                                                        return (
                                                            <button
                                                                key={t}
                                                                onClick={() => isAvailable && setSelectedType(t)}
                                                                disabled={isUnavailable || !isAvailable}
                                                                aria-pressed={isActive}
                                                                className={[
                                                                    'rounded-xl border px-3.5 py-2 text-sm transition-all',
                                                                    !isAvailable
                                                                        ? 'cursor-not-allowed border-line bg-surface-alt text-content-muted opacity-50 line-through'
                                                                        : isActive
                                                                            ? 'border-indigo-dye-700 bg-indigo-dye-700 text-white shadow-sm dark:bg-indigo-dye-500 dark:text-charcoal-950'
                                                                            : 'border-line bg-surface-raised text-content-strong hover:border-indigo-dye-400',
                                                                ].join(' ')}
                                                            >
                                                                {t}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}

                                        <div>
                                            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-content-muted">Quantity</h2>
                                            <div className="inline-flex items-stretch overflow-hidden rounded-xl border border-line">
                                                <button onClick={decreaseQuantity} disabled={isUnavailable} aria-label="Decrease quantity" className="px-4 py-2 text-content-strong transition-colors hover:bg-surface-alt disabled:opacity-40">&ndash;</button>
                                                <span aria-live="polite" className="border-x border-line px-5 py-2 text-sm font-semibold text-content-strong">{quantity}</span>
                                                <button onClick={increaseQuantity} disabled={isUnavailable} aria-label="Increase quantity" className="px-4 py-2 text-content-strong transition-colors hover:bg-surface-alt disabled:opacity-40">+</button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="mt-8 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                                <p className="font-display text-3xl font-bold text-content-strong">
                                    ₹ {product.category === 'Fabrics' ? totalFabricPrice : totalStandardPrice}
                                </p>
                                <Button onClick={handleAddToCart} disabled={isAddToCartDisabled} size="lg" className="w-full sm:w-auto">
                                    <FaShoppingCart /> Add to Cart
                                </Button>
                            </div>

                            {product.outOfStock && (
                                <p className="mt-4 rounded-xl bg-red-50 py-2.5 text-center text-sm font-semibold text-red-600 dark:bg-red-950/60 dark:text-red-400">Out of Stock</p>
                            )}
                            {!product.outOfStock && product.comingSoon && (
                                <p className="mt-4 rounded-xl bg-yellow-50 py-2.5 text-center text-sm font-semibold text-yellow-600 dark:bg-yellow-950/60 dark:text-yellow-400">Coming Soon</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default ProductInfo;


