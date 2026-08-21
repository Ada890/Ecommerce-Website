import React, {useContext, useEffect, useState} from 'react';
import {AiOutlineShoppingCart} from 'react-icons/ai';
import Layout from '@components/Layout.tsx';
import Loader from '@components/Loader';
import MyContext from '@context/myContext.ts';
import {collection, getFirestore, onSnapshot, query, where} from 'firebase/firestore';
import {useUser} from '@hooks/useUser';
import OrderDetailsModal from '@components/OrderDetailsModal';
import {type Order, type OrderWithId} from '@/types/type.ts';
import { usePageMeta } from '@/hooks/usePageMeta';

const Orders: React.FC = () => {
    usePageMeta('My Orders — NavBharat Khadi', 'Track and review your khadi orders.');
    const { mode } = useContext(MyContext);
    const { uid } = useUser();
    const db = getFirestore();

    const [orders, setOrders] = useState<OrderWithId[]>([]);
    const [selectedOrder, setSelectedOrder] = useState<OrderWithId | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!uid) return;
        const q = query(collection(db, 'orders'), where('userId', '==', uid));

        return onSnapshot(
            q,
            snapshot => {
                const docs = snapshot.docs.map(d => ({ id: d.id, ...(d.data() as Order) }));
                docs.sort((a, b) => {
                    const aMs = a.placedAt.seconds * 1000 + a.placedAt.nanoseconds / 1e6;
                    const bMs = b.placedAt.seconds * 1000 + b.placedAt.nanoseconds / 1e6;
                    return bMs - aMs;
                });
                setOrders(docs);
                setLoading(false);
            },
            error => {
                console.error('Orders listener failed:', error);
                setLoading(false);
            }
        );
    }, [uid, db]);
    const textColor = mode === 'dark' ? 'text-gray-100' : 'text-gray-900';
    const bgColor   = mode === 'dark' ? 'bg-gray-800'   : 'bg-white';

    const formatDate = (ts: { seconds: number; nanoseconds: number }) => {
        const d = new Date(ts.seconds * 1000 + ts.nanoseconds / 1e6);
        return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    return (
        <Layout>
            <div className="p-6 max-w-5xl mx-auto">
                {loading ? (
                    <div className="flex justify-center py-20"><Loader /></div>
                ) : orders.length === 0 ? (
                    <div className={`${bgColor} ${textColor} flex flex-col items-center justify-center h-full min-h-[60vh] px-4 py-12 rounded-lg shadow-md`}>
                        <AiOutlineShoppingCart size={64} className="text-gray-400" />
                        <h2 className="mt-4 text-2xl font-semibold">No Orders Yet</h2>
                        <p className="mt-2 text-sm">You haven’t placed any orders. Once you do, they’ll show up here.</p>
                    </div>
                ) : (
                    <>
                        <h1 className={`text-3xl font-bold mb-6 ${textColor}`}>My Orders</h1>
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {orders.map(o => (
                                <div
                                    key={o.id}
                                    onClick={() => setSelectedOrder(o)}
                                    className={`cursor-pointer p-6 rounded-xl shadow-lg hover:shadow-2xl transform hover:-translate-y-1 transition ${bgColor} ${textColor}`}
                                >
                                    <div className="flex justify-between items-center mb-4">
                                        {/* use document ID (Razorpay order id) */}
                                        <span className="text-sm text-gray-500">#{o.id}</span>
                                        <span className="text-xs">{formatDate(o.placedAt)}</span>
                                    </div>

                                    {/* show “Order #…” since there’s no o.name */}
                                    <h2 className="font-semibold text-lg mb-2">Order #{o.id}</h2>

                                    <p className="mb-2">{o.cartTotalItems} item(s)</p>

                                    <span
                                        className={`inline-block px-3 py-1 text-xs font-medium rounded-full ${
                                            o.razorpayOrder.status === 'paid'
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-red-100 text-red-800'
                                        }`}
                                    >
      {o.razorpayOrder.status === 'paid' ? 'SUCCESS' : 'FAILED'}
    </span>

                                    {/* pull the paid amount from paymentInfo */}
                                    <p className="mt-4 text-xl font-bold">
                                        ₹{(o.paymentInfo.amount! / 100).toLocaleString('en-IN')}
                                    </p>
                                </div>
                            ))}

                        </div>
                    </>
                )}

                {selectedOrder && (
                    <OrderDetailsModal
                        order={selectedOrder}
                        onClose={() => setSelectedOrder(null)}
                    />
                )}
            </div>
        </Layout>
    );
};

export default Orders;


