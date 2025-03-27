import React, { useState } from 'react';
import { FaHeart, FaRegHeart, FaShoppingCart } from 'react-icons/fa';
import DummyProduct from '../assets/DummyProduct.png';
import Product1 from '../assets/Product1.jpg';

interface Product {
    id: number;
    title: string;
    description: string;
    tags: string[];
    price: number;
    imageUrl?: string;
}

const products: Product[] = [
    {
        id: 1,
        title: 'Product One',
        description: 'This is a brief description of Product One.',
        tags: ['New Arrival', 'Limited Edition'],
        price: 2999,
        imageUrl: Product1,
    },
    {
        id: 2,
        title: 'Product Two',
        description: 'This is a brief description of Product Two.',
        tags: ['Best Seller'],
        price: 3999,
        // imageUrl: 'https://via.placeholder.com/300',
    },
    {
        id: 3,
        title: 'Product Three',
        description: 'This is a brief description of Product Three.',
        tags: ['Limited Edition'],
        price: 4999,
        // No imageUrl provided to test default image
    },
    {
        id: 4,
        title: 'Product Four',
        description: 'This is a brief description of Product Four.',
        tags: ['Sale', 'Popular'],
        price: 1999,
        // imageUrl: 'https://via.placeholder.com/300',
    },
];

const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
    const [isWishlisted, setIsWishlisted] = useState(false);

    const toggleWishlist = () => {
        setIsWishlisted(!isWishlisted);
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
            <div className="relative bg-white">
                <img
                    src={product.imageUrl || DummyProduct}
                    alt={product.title}
                    className="w-full h-48 object-cover transition-transform duration-300 hover:scale-105"
                />
                <button
                    onClick={toggleWishlist}
                    className="absolute bottom-2 right-2 bg-white dark:bg-gray-700 p-2 rounded-full shadow-md"
                >
                    {isWishlisted ? <FaHeart className="text-red-500" /> : <FaRegHeart className="text-gray-500" />}
                </button>
            </div>
            <div className="p-4">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{product.title}</h2>
                <p className="text-gray-600 dark:text-gray-300 text-sm">{product.description}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                    {product.tags.map((tag, index) => (
                        <span
                            key={index}
                            className="text-blue-600 dark:text-blue-400 text-xs font-medium bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded-full"
                        >
                            {tag}
                        </span>
                    ))}
                </div>
                <div className="mt-4 flex items-center justify-between">
                    <span className="text-gray-900 dark:text-white text-xl font-bold">
                        ₹ {product.price.toLocaleString('en-IN')}
                    </span>
                    <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center">
                        <FaShoppingCart className="mr-2" />
                        Add to Cart
                    </button>
                </div>
            </div>
        </div>
    );
};

const ProductList: React.FC = () => {
    return (
        <section className="py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-blue-900 dark:text-white">Top Collection</h1>
                    <div className="w-16 h-1 bg-blue-900 dark:bg-blue-900 mt-2"></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {products.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default ProductList;
