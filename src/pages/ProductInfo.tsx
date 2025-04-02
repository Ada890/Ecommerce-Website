import React, { useState, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FaShoppingCart, FaHeart, FaRegHeart } from 'react-icons/fa';
import { Product } from '../types/type';
import { products } from '../constants';
import DummyProduct from '@assets/DummyProduct.png';
import Layout from "@components/Layout.tsx";
import MyContext from "@context/myContext.ts";

const ProductInfo: React.FC = () => {
    const { mode } = useContext(MyContext);
    const { id } = useParams<{ id: string }>();
    const product: Product | undefined = products.find((p) => p.id === Number(id));
    const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
    const [isWishlisted, setIsWishlisted] = useState(false);

    if (!product) {
        return (
            <div className="p-4 text-center">
                <p className="text-red-500">Product not found.</p>
                <Link to="/" className="text-blue-500 underline">Back to Products</Link>
            </div>
        );
    }

    const images: string[] =
        product.imageUrl && product.imageUrl.length > 0
            ? product.imageUrl
            : [DummyProduct, DummyProduct, DummyProduct, DummyProduct];

    const toggleWishlist = () => {
        setIsWishlisted(!isWishlisted);
    };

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
                                    className={`flex-shrink-0 border ${selectedImageIndex === index ? 'border-blue-600' : 'border-gray-300'} rounded-md overflow-hidden focus:outline-none`}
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
