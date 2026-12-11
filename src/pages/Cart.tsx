import React, { useContext, useEffect, useMemo } from 'react';
import { FaRegTrashAlt, FaShoppingCart } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '@components/Layout';
import DummyProduct from '@assets/DummyProduct.png';
import MyContext from '@context/myContext';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '@redux/store';
import {
    incrementQuantityAsync,
    decrementQuantityAsync,
    removeFromCartAsync,
} from '@redux/cartSlice';
import toast from 'react-hot-toast';
import type { EnrichedCartItem } from '@/types/type';
import { Button } from '@/components/ui/Button';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useUser } from '@hooks/useUser';

const Cart: React.FC = () => {
    usePageMeta('Your Cart — NavBharat Khadi', 'Review your selected khadi products before checkout.', { noindex: true });
    const { products } = useContext(MyContext);
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const cartEntries = useSelector((state: RootState) => state.cart);
    const { uid } = useUser();

    // Cart lines whose product was deleted by an admin would otherwise linger
    // forever and keep inflating the navbar badge.
    const missingEntries = useMemo(() => {
        if (products.length === 0) return [];
        const availableIds = new Set(products.map(product => product.id));
        return cartEntries.filter(entry => !availableIds.has(entry.productId));
    }, [cartEntries, products]);

    useEffect(() => {
        if (!uid || missingEntries.length === 0) return;
        for (const entry of missingEntries) {
            void dispatch(
                removeFromCartAsync({
                    productId: entry.productId,
                    size: entry.size,
                    type: entry.type,
                }),
            )
                .unwrap()
                .catch(() => undefined);
        }
    }, [dispatch, missingEntries, uid]);

    const enriched = cartEntries
        .map(entry => {
            const product = products.find(p => p.id === entry.productId);
            if (!product) return null;

            const enrichedItem: EnrichedCartItem = {
                product,
                quantity: entry.quantity,
            };

            if (entry.size !== undefined) enrichedItem.size = entry.size;
            if (entry.type !== undefined) enrichedItem.type = entry.type;

            return enrichedItem;
        })
        .filter((x): x is EnrichedCartItem => x !== null);

    // Empty-cart state
    if (enriched.length === 0) {
        return (
            <Layout>
                <div className="texture-weave flex h-[70vh] w-full flex-col items-center justify-center px-4 text-center">
                    <span className="flex h-20 w-20 items-center justify-center rounded-full bg-surface-raised shadow-card">
                        <FaShoppingCart className="text-3xl text-content-muted" />
                    </span>
                    <h1 className="mt-6 font-display text-2xl font-semibold text-content-strong">Your cart is empty</h1>
                    <p className="mt-2 max-w-sm text-content-muted">
                        Handwoven shirts, kurtas and fabrics are waiting for you.
                    </p>
                    <Link to="/allproducts" className="mt-6">
                        <Button size="lg">Shop Products</Button>
                    </Link>
                </div>
            </Layout>
        );
    }

    // Handlers now accept size and type as well
    const handleIncrease = async (productId: string, size?: string, type?: string) => {
        try {
            await dispatch(incrementQuantityAsync({ productId, size, type })).unwrap();
        } catch {
            toast.error('Could not increase quantity');
        }
    };

    const handleDecrease = async (productId: string, size?: string, type?: string) => {
        try {
            await dispatch(decrementQuantityAsync({ productId, size, type })).unwrap();
        } catch {
            toast.error('Could not decrease quantity');
        }
    };

    const handleRemove = async (productId: string, size?: string, type?: string) => {
        try {
            await dispatch(removeFromCartAsync({ productId, size, type })).unwrap();
        } catch {
            toast.error('Could not remove item');
        }
    };

    // Order summary calculations
    const originalPrice = enriched.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
    );
    const tax      = originalPrice * 0.1;
    const discount = originalPrice * 0.05;
    // Rounded to paise to match the server-side Razorpay amount.
    const total    = Math.round((originalPrice + tax - discount) * 100) / 100;

    return (
        <Layout>
            <div className="mx-auto max-w-5xl p-4 sm:p-6">
                <h1 className="mb-6 font-display text-2xl font-bold tracking-tight text-content-strong sm:text-3xl">
                    Your Cart <span className="text-lg font-normal text-content-muted">({totalItemsLabel(enriched.length)})</span>
                </h1>

                <div className="flex flex-col gap-6 md:flex-row md:gap-8">
                    {/* Cart Items */}
                    <ul className="w-full space-y-4 md:w-2/3">
                        {enriched.map(item => {
                            const { product, quantity, size, type } = item;
                            const pid      = product.id!;
                            const imageUrl = product.imageUrl?.[0] || DummyProduct;
                            const isFabric = product.category === 'Fabrics';

                            return (
                                <li
                                    key={`${pid}-${size || 'nosize'}-${type || 'notype'}`}
                                    className="relative flex items-center gap-4 rounded-card border border-line bg-surface-raised p-4 shadow-card transition-shadow hover:shadow-card-hover"
                                >
                                    <button
                                        onClick={() => handleRemove(pid, size, type)}
                                        aria-label={`Remove ${product.title} from cart`}
                                        className="absolute right-2 top-2 rounded-full p-1.5 text-content-muted transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/60"
                                    >
                                        <FaRegTrashAlt />
                                    </button>

                                    <img
                                        src={imageUrl}
                                        alt={product.title}
                                        loading="lazy"
                                        className="h-24 w-24 shrink-0 rounded-xl border border-line bg-khadi-100 object-cover dark:bg-charcoal-900"
                                    />

                                    <div className="flex min-w-0 flex-1 flex-col pr-6">
                                        <Link
                                            to={`/productInfo/${pid}`}
                                            state={{ product, initialSize: size, initialType: type }}
                                            className="truncate font-display font-semibold text-accent hover:underline"
                                        >
                                            {product.title}
                                        </Link>
                                        <p className="line-clamp-1 text-sm text-content-muted">{product.description}</p>

                                        {(size || type) && (
                                            <div className="mt-1 text-sm text-content-muted">
                                                {size && <span className="mr-3"><strong>Size:</strong> {size}</span>}
                                                {type && <span><strong>Type:</strong> {type}</span>}
                                            </div>
                                        )}

                                        <div className="mt-2.5 flex items-center gap-3">
                                            {isFabric ? (
                                                <span className="text-sm font-medium text-content">
                                                    Length: {quantity.toFixed(2)} m
                                                </span>
                                            ) : (
                                                <div className="inline-flex items-stretch overflow-hidden rounded-lg border border-line">
                                                    <button
                                                        onClick={() => handleDecrease(pid, size, type)}
                                                        aria-label="Decrease quantity"
                                                        className="px-3 py-1 text-content-strong transition-colors hover:bg-surface-alt disabled:opacity-40"
                                                        disabled={quantity <= 1}
                                                    >
                                                        &ndash;
                                                    </button>
                                                    <span aria-live="polite" className="border-x border-line px-3.5 py-1 text-sm font-semibold text-content-strong">
                                                        {quantity}
                                                    </span>
                                                    <button
                                                        onClick={() => handleIncrease(pid, size, type)}
                                                        aria-label="Increase quantity"
                                                        className="px-3 py-1 text-content-strong transition-colors hover:bg-surface-alt"
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                            )}
                                            <span className="text-base font-bold text-content-strong">
                                                ₹{(product.price * quantity).toLocaleString('en-IN')}
                                            </span>
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>

                    {/* Order Summary */}
                    <aside className="h-fit w-full md:sticky md:top-24 md:w-1/3" aria-label="Order summary">
                        <div className="rounded-card border border-line bg-surface-raised p-6 shadow-card">
                            <h2 className="font-display text-xl font-bold text-content-strong">Order Summary</h2>
                            <dl className="mt-4 space-y-2.5 text-sm">
                                <div className="flex justify-between">
                                    <dt className="text-content-muted">Subtotal</dt>
                                    <dd className="font-medium">₹{originalPrice.toLocaleString('en-IN')}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-content-muted">GST (10%)</dt>
                                    <dd className="font-medium">₹{tax.toLocaleString('en-IN')}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-content-muted">Discount (5%)</dt>
                                    <dd className="font-medium text-green-600 dark:text-green-400">&minus; ₹{discount.toLocaleString('en-IN')}</dd>
                                </div>
                                <hr className="my-2 border-line" />
                                <div className="flex justify-between text-base font-bold text-content-strong">
                                    <dt>Total</dt>
                                    <dd>₹{total.toLocaleString('en-IN')}</dd>
                                </div>
                            </dl>
                            <Button onClick={() => navigate('/checkout')} size="lg" className="mt-5 w-full">
                                Proceed to Checkout
                            </Button>
                            <p className="mt-3 text-center text-xs text-content-muted">
                                Secure payment via Razorpay · Free returns within 10 days
                            </p>
                        </div>
                    </aside>
                </div>
            </div>
        </Layout>
    );
};

function totalItemsLabel(lines: number): string {
    return `${lines} item${lines === 1 ? '' : 's'}`;
}

export default Cart;


