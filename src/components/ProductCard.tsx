import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { FaHeart, FaRegHeart, FaShoppingCart } from 'react-icons/fa';
import DummyProduct from '@assets/DummyProduct.png';
import { ProductCardProps } from '@/types/type';
import MyContext from '@context/myContext';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '@redux/store';
import { addToCartAsync } from '@redux/cartSlice';
import toast from 'react-hot-toast';
import { useWishlist } from '@hooks/useWishlist';

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
    const { mode } = useContext(MyContext);
    const dispatch = useDispatch<AppDispatch>();

    // get uid from stored user
    const uid = JSON.parse(localStorage.getItem('user') || '{}')?.uid || null;
    const { wishlist, toggleWishlist } = useWishlist(uid);
    const isWishlisted = product.id ? wishlist.includes(product.id) : false;

    const handleAddToCart = async (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault()
        e.stopPropagation()

        if (!product.id) {
            return toast.error('Invalid product ID')
        }

        const payload = { productId: product.id, quantity: 1 }
        try {
            await dispatch(addToCartAsync(payload)).unwrap()
            toast.success('Product added to cart')
        } catch (err) {
            toast.error((err as string) || 'Failed to add to cart')
        }
    }


    const handleToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (product.id) toggleWishlist(product.id);
    };

    return (
        <Link
            to={`/productInfo/${product.id}`}
            state={{ product }}
            className={`flex flex-row md:flex-col items-center md:items-stretch p-4 rounded-lg shadow-md transition-transform transform hover:scale-105 cursor-pointer ${
                mode === 'dark' ? 'bg-gray-800' : 'bg-white'
            }`}
        >
            <div className="flex-shrink-0 w-1/3 md:w-full h-24 md:h-48 overflow-hidden rounded-md bg-gray-200">
                <img
                    src={product.imageUrl?.[0] || DummyProduct}
                    alt={product.title}
                    className="w-full h-full object-cover"
                />
            </div>

            <div className="ml-4 md:ml-0 mt-0 md:mt-4 flex-1 flex flex-col justify-between w-2/3 md:w-full">
                <div>
                    <h2
                        className={`text-lg font-semibold truncate ${
                            mode === 'dark' ? 'text-white' : 'text-gray-900'
                        }`}
                    >
                        {product.title}
                    </h2>
                    <p
                        className={`text-sm line-clamp-3 mt-1 ${
                            mode === 'dark' ? 'text-gray-300' : 'text-gray-600'
                        }`}
                    >
                        {product.description}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-2">
                        {product.tags.map((tag, idx) => (
                            <span
                                key={idx}
                                className={`text-xs font-medium px-2 py-0.5 rounded-full truncate ${
                                    mode === 'dark' ? 'text-blue-400 bg-blue-900' : 'text-blue-600 bg-blue-100'
                                }`}
                            >
                {tag}
              </span>
                        ))}
                    </div>
                </div>

                <div className="mt-3 flex items-center justify-between">
          <span
              className={`text-xl font-bold ${
                  mode === 'dark' ? 'text-white' : 'text-gray-900'
              }`}
          >
            ₹{product.price.toLocaleString('en-IN')}
          </span>
                    <div className="flex items-center">
                        <button onClick={handleToggle} className="p-2 rounded-full">
                            {isWishlisted ? (
                                <FaHeart className="text-red-500" />
                            ) : (
                                <FaRegHeart className="text-gray-500" />
                            )}
                        </button>
                        <button
                            onClick={handleAddToCart}
                            className="ml-2 p-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center"
                        >
                            <FaShoppingCart />
                        </button>
                    </div>
                </div>
            </div>
        </Link>
    );
};

export default ProductCard;
