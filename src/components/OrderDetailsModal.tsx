import React, { useContext } from 'react';
import { AiOutlineClose } from 'react-icons/ai';
import MyContext from '@context/myContext';
import { OrderDetailsModalProps, OrderWithId } from '@/types/type.ts';

const OrderDetailsModal: React.FC<{
    order: OrderWithId;
    onClose: OrderDetailsModalProps['onClose'];
}> = ({ order, onClose }) => {
    const { mode } = useContext(MyContext);

    const bgColor   = mode === 'dark' ? 'bg-gray-800' : 'bg-white';
    const textColor = mode === 'dark' ? 'text-gray-100' : 'text-gray-900';
    const borderCol = mode === 'dark' ? 'border-gray-700' : 'border-gray-200';

    const {
        name,
        address,
        pincode,
        mobile,
        cartSnapshot,
        cartTotalItems,
        razorpayOrder,
        paymentInfo,
        placedAt
    } = order;

    const items: { productId: string; quantity: number }[] =
        typeof cartSnapshot === 'string' ? JSON.parse(cartSnapshot) : cartSnapshot;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div
                className={`relative w-full max-w-md max-h-[90vh] overflow-y-auto p-5 sm:p-6 rounded-lg shadow-lg ${bgColor} ${textColor} border ${borderCol}`}
            >
                <button
                    onClick={onClose}
                    className="absolute top-3 right-3 p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full"
                >
                    <AiOutlineClose size={20}/>
                </button>

                <h2 className="text-xl font-bold mb-4">Order Details</h2>

                <div className="space-y-2 text-sm">
                    <p><strong>Order #:</strong> {razorpayOrder.receipt}</p>
                    <p><strong>Name:</strong> {name}</p>
                    <p><strong>Address:</strong> {address}, {pincode}</p>
                    <p><strong>Mobile:</strong> {mobile}</p>

                    <h3 className="mt-4 font-semibold">Items ({cartTotalItems})</h3>
                    <ul className="list-disc ml-5">
                        {items?.map((item, idx) => (
                            <li key={idx}>{item.productId} × {item.quantity}</li>
                        ))}
                    </ul>

                    <p className="mt-4">
                        <strong>Amount:</strong> ₹{(razorpayOrder.amount / 100).toLocaleString('en-IN')}
                    </p>
                    <p>
                        <strong>Status:</strong>{' '}
                        {razorpayOrder.status === 'paid'
                            ? <span className="text-green-600 font-medium">SUCCESS</span>
                            : <span className="text-red-600 font-medium">FAILED</span>}
                    </p>

                    <p>
                        <strong>Payment ID:</strong>{' '}
                        {paymentInfo.paymentId
                            ? paymentInfo.paymentId
                            : 'N/A'}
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
