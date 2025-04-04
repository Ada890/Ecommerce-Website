import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { FaHeart, FaRegHeart, FaShoppingCart } from 'react-icons/fa';
import DummyProduct from '@assets/DummyProduct.png';
import { products } from "../constants.ts";
import { Product } from "../types/type.ts";
import MyContext from "@context/myContext.ts";

const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
    const { mode } = useContext(MyContext);
    const [isWishlisted, setIsWishlisted] = useState(false);

    const toggleWishlist = () => {
        setIsWishlisted(!isWishlisted);
    };

    return (
        <Link to={`/productInfo/${product.id}`} className="block">
            <div className={`rounded-lg shadow-md overflow-hidden ${mode === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
                <div className={`relative ${mode === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
                    <img
                        src={product.imageUrl && product.imageUrl.length > 0 ? product.imageUrl[0] : DummyProduct}
                        alt={product.title}
                        className="w-full h-48 object-cover transition-transform duration-300 hover:scale-105"
                    />
                    <button
                        onClick={(e) => { e.preventDefault(); toggleWishlist(); }}
                        className="absolute bottom-2 right-2 bg-white dark:bg-gray-700 p-2 rounded-full shadow-md"
                    >
                        {isWishlisted ? <FaHeart className="text-red-500" /> : <FaRegHeart className="text-gray-500" />}
                    </button>
                </div>
                <div className="p-4">
                    <h2 className={`text-lg font-semibold ${mode === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {product.title}
                    </h2>
                    <p className={`text-sm ${mode === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                        {product.description}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                        {product.tags.map((tag, index) => (
                            <span
                                key={index}
                                className={`text-xs font-medium px-2 py-1 rounded-full 
                                    ${mode === 'dark' ? 'text-blue-400 bg-blue-900' : 'text-blue-600 bg-blue-100'}`}
                            >
                                {tag}
                            </span>
                        ))}
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                        <span className={`text-xl font-bold ${mode === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                            ₹ {product.price.toLocaleString('en-IN')}
                        </span>
                        <button
                            onClick={(e) => e.preventDefault()}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center"
                        >
                            <FaShoppingCart className="mr-2" />
                            Add to Cart
                        </button>
                    </div>
                </div>
            </div>
        </Link>
    );
};

const ProductList: React.FC = () => {
    const { mode } = useContext(MyContext);

    return (
        <section className={`py-8 px-4 sm:px-6 lg:px-8 ${mode === 'dark' ? 'bg-gray-900' : 'bg-gray-100'}`}>
            <div className="max-w-7xl mx-auto">
                <div className="mb-6">
                    <h1 className={`text-2xl font-bold ${mode === 'dark' ? 'text-white' : 'text-blue-900'}`}>
                        Top Collection
                    </h1>
                    <div className={`w-16 h-1 mt-2 ${mode === 'dark' ? 'bg-blue-400' : 'bg-blue-900'}`} />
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
