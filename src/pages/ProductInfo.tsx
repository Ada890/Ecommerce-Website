import React, { useState, useContext } from 'react';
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
import type { Product } from '@/types/type';

const ProductInfo: React.FC = () => {
    const { mode } = useContext(MyContext);
    const { id } = useParams<{ id: string }>();
    const location = useLocation();
    const { product } = (location.state as { product?: Product }) ?? {};

    const dispatch = useDispatch<AppDispatch>();
    const uid = JSON.parse(localStorage.getItem('user') || '{}')?.uid || null;
    const { wishlist, toggleWishlist, loading: wishlistLoading } = useWishlist(uid);
    const isWishlisted = product?.id ? wishlist.includes(product.id) : false;


    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const colors = ['red', 'blue', 'green', 'yellow', 'black'];
    const sizes = ['S', 'M', 'L', 'XL', '2XL'];
    const [selectedColor, setSelectedColor] = useState(colors[0]);
    const [selectedSize, setSelectedSize] = useState(sizes[1]);
    const [quantity, setQuantity] = useState(1);
    const [length, setLength] = useState(1);

    // If product is missing or mismatched, show fallback
    if (!product || product.id !== id) {
        return (
            <Layout>
                <div className="p-6 text-center">
                    <p className="text-red-500 mb-4">Product data not available.</p>
                    <Link to="/allproducts" className="text-blue-500 underline">
                        Back to Products
                    </Link>
                </div>
            </Layout>
        );
    }

    // Compute availability
    const isUnavailable = product.outOfStock || product.comingSoon;
    // Image & UI state
    const images = product.imageUrl?.length ? product.imageUrl : [DummyProduct];

    const decreaseQuantity = () => setQuantity(q => Math.max(1, q - 1));
    const increaseQuantity = () => setQuantity(q => q + 1);

    const handleAddToCart = async () => {
        if (isUnavailable) {
            return;
        }

        const productId = product.id!;
        const payload =
            product.category === 'Fabrics'
                ? { productId, quantity: length }
                : { productId, quantity };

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
    const totalStandardPrice = product.price.toLocaleString('en-IN');

    return (
        <Layout>
            <div
                className={`max-w-5xl mx-auto rounded-lg shadow-md p-6 ${
                    mode === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'
                }`}
            >
                <div className="flex flex-col md:flex-row gap-8 justify-between">
                    {/* Image Section */}
                    <div className="md:w-[48%] flex flex-col items-center">
                        <div className="relative border rounded-md overflow-hidden">
                            <img
                                src={images[selectedImageIndex]}
                                alt={product.title}
                                className="w-full h-96 object-cover transition-transform duration-300 hover:scale-105"
                            />
                            <button
                                onClick={() => toggleWishlist(product.id!)}
                                disabled={wishlistLoading}
                                className="absolute bottom-2 right-2 bg-white dark:bg-gray-700 p-2 rounded-full shadow-md disabled:opacity-50"
                            >
                                {isWishlisted ? (
                                    <FaHeart className="text-red-500" />
                                ) : (
                                    <FaRegHeart className="text-gray-500" />
                                )}
                            </button>
                        </div>
                        <div className="mt-4 flex justify-center space-x-2 overflow-x-auto scrollbar-hide">
                            {images.map((img: string, idx: number) => (
                                <button
                                    key={idx}
                                    onClick={() => setSelectedImageIndex(idx)}
                                    className={`flex-shrink-0 border ${
                                        selectedImageIndex === idx
                                            ? 'border-blue-600'
                                            : 'border-gray-300 dark:border-gray-600'
                                    } rounded-md overflow-hidden`}
                                >
                                    <img src={img} alt={`thumb-${idx}`} className="w-16 h-16 object-cover" />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Details Section */}
                    <div className="md:w-[48%] flex flex-col justify-between">
                        <div>
                            <h1 className="text-3xl font-bold">{product.title}</h1>
                            <p className="mt-4">{product.description}</p>
                            <div className="mt-4 flex flex-wrap gap-2">
                                {product.tags.map((tag: string, i: number) => (
                                    <span
                                        key={i}
                                        className="bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 text-xs font-medium px-2 py-1 rounded-full"
                                    >
                    {tag}
                  </span>
                                ))}
                            </div>

                            {product.category === 'Fabrics' ? (
                                <div className="mt-6 text-center">
                                    <h2 className="text-md font-medium mb-2">Length (m): {length.toFixed(2)}</h2>
                                    <input
                                        type="range"
                                        min="1"
                                        max="30"
                                        step="0.25"
                                        value={length}
                                        onChange={e => setLength(parseFloat(e.target.value))}
                                        className="w-full max-w-lg mx-auto"
                                        disabled={isUnavailable}
                                    />
                                    <p className="mt-1 text-sm">
                                        Price per meter: ₹ {perMeterPrice.toLocaleString('en-IN')}
                                    </p>
                                </div>
                            ) : (
                                <div className="mt-6 space-y-4">
                                    {/* Color Picker */}
                                    <div>
                                        <h2 className="text-lg font-semibold mb-2">Color</h2>
                                        <div className="flex gap-2">
                                            {colors.map((c: string) => (
                                                <button
                                                    key={c}
                                                    onClick={() => setSelectedColor(c)}
                                                    className={`w-8 h-8 rounded-full border-2 ${
                                                        selectedColor === c
                                                            ? 'border-blue-600'
                                                            : 'border-gray-300 dark:border-gray-600'
                                                    }`}
                                                    style={{ backgroundColor: c }}
                                                    disabled={isUnavailable}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                    {/* Size Picker */}
                                    <div>
                                        <h2 className="text-lg font-semibold mb-2">Size</h2>
                                        <div className="flex gap-2">
                                            {sizes.map((s: string) => (
                                                <button
                                                    key={s}
                                                    onClick={() => setSelectedSize(s)}
                                                    className={`px-3 py-1 border rounded-md ${
                                                        selectedSize === s
                                                            ? 'bg-blue-600 text-white'
                                                            : 'bg-white text-gray-900 dark:bg-gray-800 dark:text-gray-100'
                                                    }`}
                                                    disabled={isUnavailable}
                                                >
                                                    {s}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    {/* Quantity */}
                                    <div>
                                        <h2 className="text-lg font-semibold mb-2">Quantity</h2>
                                        <div className="flex items-center">
                                            <button
                                                onClick={decreaseQuantity}
                                                className="px-3 py-1 border rounded-l-md bg-white dark:bg-gray-800 dark:text-gray-200"
                                                disabled={isUnavailable}
                                            >
                                                –
                                            </button>
                                            <span className="px-4 py-1 border-t border-b bg-white dark:bg-gray-800 dark:text-gray-200">
                        {quantity}
                      </span>
                                            <button
                                                onClick={increaseQuantity}
                                                className="px-3 py-1 border rounded-r-md bg-white dark:bg-gray-800 dark:text-gray-200"
                                                disabled={isUnavailable}
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Price & Cart Button */}
                        <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-2xl font-bold">
                                ₹ {product.category === 'Fabrics' ? totalFabricPrice : totalStandardPrice}
                            </p>
                            <button
                                onClick={handleAddToCart}
                                disabled={isUnavailable}
                                className={`mt-4 sm:mt-0 w-full sm:w-auto flex items-center justify-center px-4 py-2 rounded-md ${
                                    isUnavailable
                                        ? 'bg-gray-400 cursor-not-allowed text-gray-200'
                                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                                }`}
                            >
                                <FaShoppingCart className="mr-2" /> Add to Cart
                            </button>
                        </div>

                        {/* Conditional “Out of Stock” / “Coming Soon” Message */}
                        {product.outOfStock && (
                            <div className="mt-4 text-center w-full">
                                <span className="text-red-500 font-semibold">Out of Stock</span>
                            </div>
                        )}
                        {!product.outOfStock && product.comingSoon && (
                            <div className="mt-4 text-center w-full">
                                <span className="text-yellow-500 font-semibold">Coming Soon</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default ProductInfo;
