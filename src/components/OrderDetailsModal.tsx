import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import MyContext from '@context/myContext';
import { OrderWithId } from '@/types/type';
import { AiOutlineClose } from 'react-icons/ai';
import DummyProduct from '@assets/DummyProduct.png';

const OrderDetailsModal: React.FC<{ order: OrderWithId; onClose: () => void }> = ({ order, onClose }) => {
    const { mode, products } = useContext(MyContext);
    const {
        name,
        address,
        pincode,
        mobile,
        cartSnapshot,
        cartTotalItems,
        razorpayOrder,
        paymentInfo,
        placedAt,
    } = order;

    // Normalize snapshot
    const items: { productId: string; quantity: number }[] =
        typeof cartSnapshot === 'string' ? JSON.parse(cartSnapshot) : cartSnapshot;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div
                className={`relative w-full max-w-md max-h-[90vh] overflow-y-auto p-5 sm:p-6 rounded-lg shadow-lg
          ${
                    mode === 'dark'
                        ? 'bg-gray-800 text-gray-100 border-gray-700'
                        : 'bg-white text-gray-900 border-gray-200'
                }`}
            >
                <button
                    onClick={onClose}
                    className="absolute top-3 right-3 p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full"
                >
                    <AiOutlineClose size={20} />
                </button>

                <h2 className="text-xl font-bold mb-4">Order Details</h2>

                <div className="space-y-2 text-sm mb-4">
                    <p>
                        <strong>Order Receipt:</strong> {razorpayOrder.receipt}
                    </p>
                    <p>
                        <strong>Name:</strong> {name}
                    </p>
                    <p>
                        <strong>Address:</strong> {address}, {pincode}
                    </p>
                    <p>
                        <strong>Mobile:</strong> {mobile}
                    </p>
                </div>

                <h3 className="font-semibold">Items ({cartTotalItems})</h3>
                <ul className="space-y-2 mb-4">
                    {items.map(({ productId, quantity }) => {
                        const product = products.find(p => p.id === productId);
                        if (!product) {
                            return (
                                <li key={productId} className="text-sm text-red-500">
                                    Unknown product × {quantity}
                                </li>
                            );
                        }
                        return (
                            <li key={productId}>
                                <Link
                                    to={`/productInfo/${product.id}`}
                                    state={{ product }}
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
                                        </p>
                                    </div>
                                </Link>
                            </li>
                        );
                    })}
                </ul>

                <div className="space-y-2 text-sm">
                    <p>
                        <strong>Amount:</strong> ₹{(razorpayOrder.amount / 100).toLocaleString('en-IN')}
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
                        {paymentInfo.paymentId ? paymentInfo.paymentId : 'N/A'}
                    </p>
                    <p>
                        <strong>Placed at:</strong>{' '}
                        {placedAt?.seconds
                            ? new Date(placedAt.seconds * 1000).toLocaleString('en-IN')
                            : 'Unknown'}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default OrderDetailsModal;
