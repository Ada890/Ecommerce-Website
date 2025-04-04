import React, { useState, useContext } from 'react';
import { FaRegTrashAlt } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { products } from '../constants';
import DummyProduct from '@assets/DummyProduct.png';
import Layout from "@components/Layout.tsx";
import MyContext from '@context/myContext.ts';
import Modal from "@components/Modal.tsx";


interface CartItem {
    product: typeof products[0];
    quantity: number;
}

const Cart: React.FC = () => {
    const { mode } = useContext(MyContext);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const cardClass = mode === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900';
    const buttonBgClass = mode === 'dark' ? 'bg-gray-800' : 'bg-white';
    const buttonTextClass = mode === 'dark' ? 'text-white' : 'text-gray-900';
    const iconClass = mode === 'dark' ? 'text-gray-300 hover:text-red-500' : 'text-gray-500 hover:text-red-500';

    const [cartItems, setCartItems] = useState<CartItem[]>(() =>
        products.map(product => ({
            product,
            quantity: 1,
        }))
    );

    const increaseQuantity = (id: number) => {
        setCartItems(prev =>
            prev.map(item =>
                item.product.id === id ? { ...item, quantity: item.quantity + 1 } : item
            )
        );
    };

    const decreaseQuantity = (id: number) => {
        setCartItems(prev =>
            prev.map(item =>
                item.product.id === id && item.quantity > 1
                    ? { ...item, quantity: item.quantity - 1 }
                    : item
            )
        );
    };

    const removeItem = (id: number) => {
        setCartItems(prev => prev.filter(item => item.product.id !== id));
    };

    const originalPrice = cartItems.reduce(
        (acc, item) => acc + item.product.price * item.quantity,
        0
    );
    const tax = originalPrice * 0.1;
    const discount = originalPrice * 0.05;
    const total = originalPrice + tax - discount;

    return (
        <Layout>
            <div className="max-w-4xl mx-auto p-4">
                <div className="flex flex-col md:flex-row gap-4 md:gap-8">
                    <div className="w-full md:w-2/3 space-y-4">
                        {cartItems.map((item) => {
                            const imageUrl =
                                item.product.imageUrl && item.product.imageUrl.length > 0
                                    ? item.product.imageUrl[0]
                                    : DummyProduct;
                            return (
                                <div
                                    key={item.product.id}
                                    className={`relative flex items-center p-4 rounded-lg shadow ${cardClass}`}
                                >
                                    {/* Trash Button - Positioned at Top Right */}
                                    <button
                                        onClick={() => removeItem(item.product.id)}
                                        className={`absolute top-2 right-2 ${iconClass}`}
                                    >
                                        <FaRegTrashAlt />
                                    </button>

                                    {/* Product Image */}
                                    <img
                                        src={imageUrl}
                                        alt={item.product.title}
                                        className="w-24 h-24 object-cover rounded-md"
                                    />

                                    {/* Product Info and Controls */}
                                    <div className="ml-4 flex-1 flex flex-col">
                                        {/* Clickable Title */}
                                        <Link to={`/productInfo/${item.product.id}`} className="text-lg font-bold text-blue-500 hover:underline">
                                            {item.product.title}
                                        </Link>

                                        {/* Clickable Description */}
                                        <Link to={`/productInfo/${item.product.id}`} className="text-sm text-gray-400 hover:underline">
                                            {item.product.description}
                                        </Link>

                                        {/* Quantity Controls */}
                                        <div className="mt-2 flex items-center">
                                            <button
                                                onClick={() => decreaseQuantity(item.product.id)}
                                                className={`px-2 py-1 border rounded-l-md ${buttonBgClass} ${buttonTextClass}`}
                                            >
                                                -
                                            </button>
                                            <span className={`px-3 py-1 border-t border-b ${buttonBgClass} ${buttonTextClass}`}>
                                                {item.quantity}
                                            </span>
                                            <button
                                                onClick={() => increaseQuantity(item.product.id)}
                                                className={`px-2 py-1 border rounded-r-md ${buttonBgClass} ${buttonTextClass}`}
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>

                                    {/* Price - Positioned at Bottom Right */}
                                    <div className="absolute bottom-2 right-4 text-lg font-bold">
                                        ₹ {(item.product.price * item.quantity).toLocaleString('en-IN')}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Order Summary */}
                    <div className="w-full md:w-1/3 self-start">
                        <div className={`p-4 rounded-lg shadow ${cardClass}`}>
                            <h2 className="text-xl font-bold mb-4">Order Summary</h2>
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span>Original Price</span>
                                    <span>₹ {originalPrice.toLocaleString('en-IN')}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span>Tax (10%)</span>
                                    <span>₹ {tax.toLocaleString('en-IN')}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span>Discount (5%)</span>
                                    <span>- ₹ {discount.toLocaleString('en-IN')}</span>
                                </div>
                                <hr className="my-2 border-gray-300"/>
                                <div className="flex justify-between text-base font-bold">
                                    <span>Total</span>
                                    <span>₹ {total.toLocaleString('en-IN')}</span>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsModalOpen(true)}
                                className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md"
                            >
                                Proceed to Checkout
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} mode={mode} />
        </Layout>
    );
};

export default Cart;
