import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FaShoppingCart, FaHeart, FaRegHeart } from 'react-icons/fa';
import { doc, getDoc } from 'firebase/firestore';
import { fireDB } from '@/firebase/FirebaseConfig'
import { Product } from '@/types/type';
import DummyProduct from '@assets/DummyProduct.png';
import Layout from '@components/Layout.tsx';
import MyContext from '@context/myContext.ts';

const ProductInfo: React.FC = () => {
    const { mode } = useContext(MyContext);
    const { id } = useParams<{ id: string }>();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);

    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [isWishlisted, setIsWishlisted] = useState(false);

    const colors = ['red', 'blue', 'green', 'yellow', 'black'];
    const sizes = ['S', 'M', 'L', 'XL', '2XL'];
    const [selectedColor, setSelectedColor] = useState(colors[0]);
    const [selectedSize, setSelectedSize] = useState(sizes[1]);
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        const fetchProduct = async () => {
            if (!id) return;
            try {
                const docRef = doc(fireDB, 'products', id); // `id` is a string
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    setProduct(docSnap.data() as Product);
                } else {
                    setProduct(null);
                }
            } catch (error) {
                console.error('Error fetching product:', error);
                setProduct(null);
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    if (loading) return <div className="text-center p-4">Loading...</div>;

    if (!product) {
        return (
            <div className="p-4 text-center">
                <p className="text-red-500">Product not found.</p>
                <Link to="/" className="text-blue-500 underline">Back to Products</Link>
            </div>
        );
    }

    const images = product.imageUrl?.length ? product.imageUrl : [DummyProduct, DummyProduct];

    const toggleWishlist = () => setIsWishlisted(!isWishlisted);
    const decreaseQuantity = () => quantity > 1 && setQuantity(quantity - 1);
    const increaseQuantity = () => setQuantity(quantity + 1);

    return (
        <Layout>
            <div className={`max-w-5xl mx-auto rounded-lg shadow-md p-6 ${mode === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'}`}>
                <div className="flex flex-col md:flex-row gap-8 justify-between">
                    {/* Image Section */}
                    <div className="md:w-[48%] ml-[-2%] flex flex-col items-center">
                        <div className="relative border rounded-md overflow-hidden">
                            <img
                                src={images[selectedImageIndex]}
                                alt={product.title}
                                className="w-full h-96 object-cover transition-transform duration-300 hover:scale-105"
                            />
                            {/* Wishlist Button positioned on current image */}
                            <button
                                onClick={toggleWishlist}
                                className="absolute bottom-2 right-2 bg-white dark:bg-gray-700 p-2 rounded-full shadow-md focus:outline-none"
                            >
                                {isWishlisted ? (
                                    <FaHeart className="text-red-500" />
                                ) : (
                                    <FaRegHeart className="text-gray-500" />
                                )}
                            </button>
                        </div>
                        {/* Centered Image Thumbnails */}
                        <div className="mt-4 flex justify-center space-x-2 overflow-x-auto scrollbar-hide">
                            {images.map((img, index) => (
                                <button
                                    key={index}
                                    onClick={() => setSelectedImageIndex(index)}
                                    className={`flex-shrink-0 border ${selectedImageIndex === index ? 'border-blue-600' : 'border-gray-300 dark:border-gray-600'} rounded-md overflow-hidden focus:outline-none`}
                                >
                                    <img
                                        src={img}
                                        alt={`${product.title} thumbnail ${index + 1}`}
                                        className="w-16 h-16 sm:w-20 sm:h-20 object-cover"
                                    />
                                </button>
                            ))}
                        </div>
                    </div>
                    {/* Product Details */}
                    <div className="md:w-[48%] mr-[-2%] flex flex-col justify-between">
                        <div>
                            <h1 className="text-3xl font-bold">{product.title}</h1>
                            <p className="mt-4">{product.description}</p>
                            <div className="mt-4 flex flex-wrap gap-2">
                                {product.tags.map((tag, index) => (
                                    <span
                                        key={index}
                                        className="bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 text-xs font-medium px-2 py-1 rounded-full"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>
                            {/* Dummy Options for Color, Size, and Quantity */}
                            <div className="mt-6 space-y-4">
                                {/* Color Options */}
                                <div>
                                    <h2 className="text-lg font-semibold mb-2">Color</h2>
                                    <div className="flex gap-2">
                                        {colors.map((color) => (
                                            <button
                                                key={color}
                                                onClick={() => setSelectedColor(color)}
                                                className={`w-8 h-8 rounded-full border-2 ${selectedColor === color ? 'border-blue-600' : 'border-gray-300 dark:border-gray-600'}`}
                                                style={{ backgroundColor: color }}
                                            />
                                        ))}
                                    </div>
                                </div>
                                {/* Size Options */}
                                <div>
                                    <h2 className="text-lg font-semibold mb-2">Size</h2>
                                    <div className="flex gap-2">
                                        {sizes.map((size) => (
                                            <button
                                                key={size}
                                                onClick={() => setSelectedSize(size)}
                                                className={`px-3 py-1 border rounded-md ${selectedSize === size
                                                    ? 'bg-blue-600 text-white'
                                                    : 'bg-white text-gray-900 dark:bg-gray-800 dark:text-gray-100'}`}
                                            >
                                                {size}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                {/* Quantity Selector */}
                                <div>
                                    <h2 className="text-lg font-semibold mb-2">Quantity</h2>
                                    <div className="flex items-center">
                                        <button
                                            onClick={decreaseQuantity}
                                            className="px-3 py-1 border rounded-l-md bg-white dark:bg-gray-800 dark:text-gray-200"
                                        >
                                            -
                                        </button>
                                        <span className="px-4 py-1 border-t border-b bg-white dark:bg-gray-800 dark:text-gray-200">
                                            {quantity}
                                        </span>
                                        <button
                                            onClick={increaseQuantity}
                                            className="px-3 py-1 border rounded-r-md bg-white dark:bg-gray-800 dark:text-gray-200"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/* Price and Add to Cart aligned in a row */}
                        <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-2xl font-bold">
                                ₹ {product.price.toLocaleString('en-IN')}
                            </p>
                            <button className="mt-4 sm:mt-0 w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center justify-center">
                                <FaShoppingCart className="mr-2" />
                                Add to Cart
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default ProductInfo;
