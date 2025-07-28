import React, { useContext } from 'react';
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

const Cart: React.FC = () => {
    const { mode, products } = useContext(MyContext);
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const cartEntries = useSelector((state: RootState) => state.cart);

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
                <div className="w-full h-[60vh] flex flex-col items-center justify-center">
                    <FaShoppingCart className="text-6xl text-gray-400" />
                    <p className="mt-4 text-xl text-gray-500">Your cart is empty!</p>
                    <Link to="/allproducts">
                        <button className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md">
                            Shop Products
                        </button>
                    </Link>
                </div>
            </Layout>
        );
    }

    // Theme-based classes
    const cardClass       = mode === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900';
    const buttonBgClass   = mode === 'dark' ? 'bg-gray-800'        : 'bg-white';
    const buttonTextClass = mode === 'dark' ? 'text-white'         : 'text-gray-900';
    const iconClass       = mode === 'dark' ? 'text-gray-300 hover:text-red-500' : 'text-gray-500 hover:text-red-500';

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
    const total    = originalPrice + tax - discount;

    return (
        <Layout>
            <div className="max-w-4xl mx-auto p-4">
                <div className="flex flex-col md:flex-row gap-4 md:gap-8">
                    {/* Cart Items */}
                    <div className="w-full md:w-2/3 space-y-4">
                        {enriched.map(item => {
                            const { product, quantity, size, type } = item;
                            const pid      = product.id!;
                            const imageUrl = product.imageUrl?.[0] || DummyProduct;
                            const isFabric = product.category === 'Fabrics';

                            return (
                                <div
                                    key={`${pid}-${size || 'nosize'}-${type || 'notype'}`}
                                    className={`relative flex items-center p-4 rounded-lg shadow ${cardClass}`}
                                >
                                    <button
                                        onClick={() => handleRemove(pid, size, type)}
                                        className={`absolute top-2 right-2 ${iconClass}`}
                                        aria-label="Remove item"
                                    >
                                        <FaRegTrashAlt />
                                    </button>

                                    <img
                                        src={imageUrl}
                                        alt={product.title}
                                        className="w-24 h-24 object-cover rounded-md"
                                    />

                                    <div className="ml-4 flex-1 flex flex-col">
                                        <Link
                                            to={`/productInfo/${pid}`}
                                            state={{ product, initialSize: size, initialType: type }}
                                            className="text-lg font-bold text-blue-500 hover:underline"
                                        >
                                            {product.title}
                                        </Link>
                                        <Link
                                            to={`/productInfo/${pid}`}
                                            state={{ product, initialSize: size, initialType: type }}
                                            className="text-sm text-gray-400 hover:underline"
                                        >
                                            {product.description}
                                        </Link>

                                        {/* Show Size and Type */}
                                        <div className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                                            {size && <span className="mr-4"><strong>Size:</strong> {size}</span>}
                                            {type && <span><strong>Type:</strong> {type}</span>}
                                        </div>

                                        <div className="mt-2">
                                            {isFabric ? (
                                                <span className="text-sm font-medium">
                                                    Length: {quantity.toFixed(2)} m
                                                </span>
                                            ) : (
                                                <div className="flex items-center">
                                                    <button
                                                        onClick={() => handleDecrease(pid, size, type)}
                                                        className={`px-2 py-1 border rounded-l-md ${buttonBgClass} ${buttonTextClass}`}
                                                        aria-label="Decrease quantity"
                                                    >
                                                        –
                                                    </button>
                                                    <span
                                                        className={`px-3 py-1 border-t border-b ${buttonBgClass} ${buttonTextClass}`}
                                                    >
                                                        {quantity}
                                                    </span>
                                                    <button
                                                        onClick={() => handleIncrease(pid, size, type)}
                                                        className={`px-2 py-1 border rounded-r-md ${buttonBgClass} ${buttonTextClass}`}
                                                        aria-label="Increase quantity"
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="absolute bottom-2 right-4 text-lg font-bold">
                                        ₹{(product.price * quantity).toLocaleString('en-IN')}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Order Summary */}
                    <div className="w-full md:w-1/3 self-start">
                        <div className={`p-4 rounded-lg shadow ${cardClass}`}>
                            <h2 className="text-xl font-bold mb-4">Order Summary</h2>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span>Original Price</span>
                                    <span>₹ {originalPrice.toLocaleString('en-IN')}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Tax (10%)</span>
                                    <span>₹ {tax.toLocaleString('en-IN')}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Discount (5%)</span>
                                    <span>- ₹ {discount.toLocaleString('en-IN')}</span>
                                </div>
                                <hr className="my-2 border-gray-300" />
                                <div className="flex justify-between text-base font-bold">
                                    <span>Total</span>
                                    <span>₹ {total.toLocaleString('en-IN')}</span>
                                </div>
                            </div>
                            <button
                                onClick={() => navigate('/checkout')}
                                className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md"
                            >
                                Proceed to Checkout
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Cart;
