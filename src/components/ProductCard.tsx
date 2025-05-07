import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { FaHeart, FaRegHeart, FaShoppingCart } from 'react-icons/fa';
import DummyProduct from '@assets/DummyProduct.png';
import { ProductCardProps } from '@/types/type';
import MyContext from '@context/myContext';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '@redux/store';
import { addToCart } from '@redux/cartSlice';
import toast from 'react-hot-toast';

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
    const { mode } = useContext(MyContext);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const dispatch = useDispatch<AppDispatch>();

    const toggleWishlist = () => setIsWishlisted(prev => !prev);

    const handleAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();
        dispatch(addToCart({ product, quantity: 1 }));
        toast.success('Product added to cart');
    };

    return (
        <div className="flex flex-col h-full rounded-lg shadow-md overflow-hidden">
            <Link
                to={`/productInfo/${product.id}`}
                className={`flex-1 flex flex-col transition-transform transform hover:scale-105 cursor-pointer
                ${mode === 'dark' ? 'bg-gray-800' : 'bg-white'}`}
            >
                <div className="relative w-full pt-[75%] overflow-hidden bg-gray-200">
                    <img
                        src={product.imageUrl?.[0] || DummyProduct}
                        alt={product.title}
                        className="absolute top-0 left-0 w-full h-full object-cover"
                    />
                    <button
                        onClick={e => { e.preventDefault(); e.stopPropagation(); toggleWishlist(); }}
                        className="absolute bottom-2 right-2 bg-white dark:bg-gray-700 p-2 rounded-full shadow-md"
                    >
                        {isWishlisted ? <FaHeart className="text-red-500" /> : <FaRegHeart className="text-gray-500" />}
                    </button>
                </div>
                <div className="p-4 flex flex-col flex-grow">
                    <h2 className={`text-lg font-semibold truncate mb-1 ${mode === 'dark' ? 'text-white' : 'text-gray-900'}`}>{product.title}</h2>
                    <p className={`text-sm line-clamp-3 mb-2 ${mode === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>{product.description}</p>
                    <div className="flex flex-wrap gap-1 mb-4">
                        {product.tags.map((tag, idx) => (
                            <span key={idx} className={`text-xs font-medium px-2 py-0.5 rounded-full truncate
                ${mode === 'dark' ? 'text-blue-400 bg-blue-900' : 'text-blue-600 bg-blue-100'}`}>{tag}</span>
                        ))}
                    </div>
                    <div className="mt-auto flex items-center justify-between">
                        <span className={`text-xl font-bold ${mode === 'dark' ? 'text-white' : 'text-gray-900'}`}>₹{product.price.toLocaleString('en-IN')}</span>
                        <button
                            onClick={handleAddToCart}
                            className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md"
                        >
                            <FaShoppingCart className="mr-1" />
                        </button>
                    </div>
                </div>
            </Link>
        </div>
    );
};
