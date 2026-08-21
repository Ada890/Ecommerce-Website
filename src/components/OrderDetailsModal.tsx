import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import MyContext from '@context/myContext';
import {type CartEntry, type OrderWithId} from '@/types/type';
import { AiOutlineClose } from 'react-icons/ai';
import DummyProduct from '@assets/DummyProduct.png';

const OrderDetailsModal: React.FC<{ order: OrderWithId; onClose: () => void }> = ({
                                                                                      order,
                                                                                      onClose,
                                                                                  }) => {
    const { mode, products } = useContext(MyContext);

    const {
        id,
        cartTotalItems,
        razorpayOrder,
        paymentInfo,
        placedAt,
    } = order;

    // Firestore structure: cartSnapshot is directly on razorpayOrder
    const rawSnapshot = razorpayOrder.cartSnapshot;
    let items: CartEntry[] = [];

    try {
        items = typeof rawSnapshot === 'string'
            ? JSON.parse(rawSnapshot)
            : Array.isArray(rawSnapshot)
                ? rawSnapshot
                : [];
    } catch (err) {
        console.error('❌ Failed to parse cartSnapshot:', err);
    }

    const totalItems = Number(razorpayOrder.cartTotalItems ?? cartTotalItems ?? 0);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div
                className={`relative w-full max-w-md max-h-[90vh] overflow-y-auto p-5 sm:p-6 rounded-lg shadow-lg ${
                    mode === 'dark'
                        ? 'bg-gray-800 text-gray-100 border-gray-700'
                        : 'bg-white text-gray-900 border-gray-200'
                }`}
            >
                <button
                    onClick={onClose}
                    className="absolute top-3 right-3 p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full"
                >
                    <AiOutlineClose size={20}/>
                </button>

                <h2 className="text-xl font-bold mb-4">Order Details</h2>

                <div className="space-y-2 text-sm mb-4">
                    <p><strong>Order ID:</strong> {id}</p>
                    <p>
                        <strong>Placed at:</strong>{' '}
                        {placedAt?.seconds
                            ? new Date(placedAt.seconds * 1000).toLocaleString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                            })
                            : 'Unknown'}
                    </p>
                </div>

                <h3 className="font-semibold">Items ({totalItems})</h3>
                <ul className="space-y-2 mb-4">
                    {items.length === 0 ? (
                        <p className="text-gray-500 text-sm">No items found in this order.</p>
                    ) : (
                        items.map(({productId, quantity, size, type}) => {  // <-- destructure size, type
                            const product = products.find(p => p.id === productId);
                            if (!product) {
                                return (
                                    <li key={`${productId}-${size ?? 'default'}-${type ?? 'default'}`}
                                        className="text-sm text-red-500">
                                        Unknown product × {quantity}
                                        {size && `, Size: ${size}`}
                                        {type && `, Type: ${type}`}
                                    </li>
                                );
                            }
                            return (
                                <li key={`${productId}-${size ?? 'default'}-${type ?? 'default'}`}>
                                    <Link
                                        to={`/productInfo/${product.id}`}
                                        state={{product}}
                                        className="flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded"
                                    >
                                        <img
                                            src={product.imageUrl?.[0] || DummyProduct}
                                            alt={product.title}
                                            className="w-12 h-12 object-contain rounded-md"
                                        />
                                        <div className="flex-1 text-sm">
                                            <p className="font-medium truncate">{product.title}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                Qty: {quantity}
                                                {size && `, Size: ${size}`}
                                                {type && `, Type: ${type}`}
                                            </p>
                                        </div>
                                    </Link>
                                </li>
                            );
                        })
                    )}
                </ul>


                <div className="space-y-2 text-sm">
                    <p>
                        <strong>Amount:</strong>{' '}
                        ₹{((paymentInfo.amount ?? 0) / 100).toLocaleString('en-IN')}
                    </p>
                    <p>
                        <strong>Status:</strong>{' '}
                        {razorpayOrder.status === 'paid' ? (
                            <span className="text-green-600 font-medium">SUCCESS</span>
                        ) : (
                            <span className="text-red-600 font-medium">FAILED</span>
                        )}
                    </p>
                    <p>
                        <strong>Payment ID:</strong>{' '}
                        {paymentInfo.paymentId ?? 'N/A'}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default OrderDetailsModal;
