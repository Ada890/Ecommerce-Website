import React, { useEffect, useMemo, useState } from 'react';
import { AiOutlineShoppingCart } from 'react-icons/ai';
import { Link } from 'react-router-dom';
import Layout from '@components/Layout';
import Loader from '@components/Loader';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { fireDB } from '@/firebase/FirebaseConfig';
import { useUser } from '@hooks/useUser';
import OrderDetailsModal from '@components/OrderDetailsModal';
import type { Order, OrderStatus, OrderWithId } from '@/types/type';
import { usePageMeta } from '@/hooks/usePageMeta';
import { normalizeOrder } from '@/utility/normalizeOrder';
import { Badge, Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

function statusVariant(status: OrderStatus): 'success' | 'warning' | 'highlight' {
    if (status === 'paid') return 'success';
    if (status === 'pending') return 'warning';
    return 'highlight';
}

const Orders: React.FC = () => {
    usePageMeta('My Orders — NavBharat Khadi', 'Track and review your khadi orders.', { noindex: true });
    const { uid } = useUser();

    const [orders, setOrders] = useState<OrderWithId[] | null>(null);
    const [selectedOrder, setSelectedOrder] = useState<OrderWithId | null>(null);

    useEffect(() => {
        if (!uid) return () => {};
        const q = query(collection(fireDB, 'orders'), where('userId', '==', uid));

        return onSnapshot(
            q,
            snapshot => {
                const docs = snapshot.docs.map(d => ({ id: d.id, ...(d.data() as Order) }));
                docs.sort((a, b) => normalizeOrder(b).placedAtMs - normalizeOrder(a).placedAtMs);
                setOrders(docs);
            },
            () => setOrders([]),
        );
    }, [uid]);

    const orderList = useMemo(() => orders ?? [], [orders]);
    const loading = Boolean(uid) && orders === null;

    return (
        <Layout>
            <div className="mx-auto max-w-5xl p-4 sm:p-6">
                {loading ? (
                    <div className="flex justify-center py-20">
                        <Loader label="Loading your orders" />
                    </div>
                ) : orderList.length === 0 ? (
                    <Card className="flex min-h-[55vh] flex-col items-center justify-center px-4 py-12 text-center">
                        <AiOutlineShoppingCart size={56} className="text-content-muted" />
                        <h1 className="mt-4 font-display text-2xl font-semibold text-content-strong">
                            No Orders Yet
                        </h1>
                        <p className="mt-2 max-w-sm text-sm text-content-muted">
                            You haven’t placed any orders yet. Once you do, they will appear here.
                        </p>
                        <Link to="/allproducts" className="mt-6">
                            <Button>Explore Products</Button>
                        </Link>
                    </Card>
                ) : (
                    <>
                        <div className="mb-6 flex items-baseline justify-between">
                            <h1 className="font-display text-2xl font-bold tracking-tight text-content-strong sm:text-3xl">
                                My Orders
                            </h1>
                            <span className="text-sm text-content-muted">
                                {orderList.length} order{orderList.length === 1 ? '' : 's'}
                            </span>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {orderList.map(order => {
                                const norm = normalizeOrder(order);
                                const dateLabel = norm.placedAtDate
                                    ? norm.placedAtDate.toLocaleDateString('en-IN', {
                                          day: 'numeric',
                                          month: 'short',
                                          year: 'numeric',
                                      })
                                    : 'Recent';

                                return (
                                    <Card
                                        key={order.id}
                                        role="button"
                                        tabIndex={0}
                                        onClick={() => setSelectedOrder(order)}
                                        onKeyDown={e => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                                e.preventDefault();
                                                setSelectedOrder(order);
                                            }
                                        }}
                                        className="cursor-pointer p-5 transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="truncate font-mono text-xs text-content-muted">
                                                #{norm.id}
                                            </span>
                                            <span className="shrink-0 text-xs text-content-muted">{dateLabel}</span>
                                        </div>

                                        <div className="mt-3 flex items-center justify-between">
                                            <p className="text-sm font-medium text-content">
                                                {norm.totalItemsCount} item{norm.totalItemsCount === 1 ? '' : 's'}
                                            </p>
                                            <Badge variant={statusVariant(norm.status)}>
                                                {norm.status.toUpperCase()}
                                            </Badge>
                                        </div>

                                        <p className="mt-4 font-mono text-xl font-bold text-content-strong">
                                            ₹{norm.amountRupees.toLocaleString('en-IN')}
                                        </p>
                                    </Card>
                                );
                            })}
                        </div>
                    </>
                )}

                {selectedOrder && (
                    <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
                )}
            </div>
        </Layout>
    );
};

export default Orders;