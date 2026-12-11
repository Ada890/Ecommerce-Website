import React, { useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MyContext from '@context/myContext';
import { collection, deleteDoc, doc, getDocs } from 'firebase/firestore';
import { fireDB, storage } from '@/firebase/FirebaseConfig';
import {
    ADMIN_TABS,
    ORDER_STATUSES,
    type AdminTab,
    type DashboardTabProps,
    type Order,
    type OrderStatus,
    type OrderWithId,
    type User,
} from '@/types/type';
import toast from 'react-hot-toast';
import { FiEdit, FiSearch, FiTrash2 } from 'react-icons/fi';
import { ref, deleteObject } from 'firebase/storage';
import OrderDetailsModal from '@components/OrderDetailsModal';
import { normalizeOrder } from '@/utility/normalizeOrder';
import { Badge, Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { usePagination } from '@/hooks/usePagination';

function statusBadgeVariant(status: OrderStatus): 'success' | 'warning' | 'highlight' {
    if (status === 'paid') return 'success';
    if (status === 'pending') return 'warning';
    return 'highlight';
}

const DashboardTab: React.FC<DashboardTabProps> = ({ setTotalUsers, setTotalSales }) => {
    const { products, loadProducts } = useContext(MyContext);
    const [users, setUsers] = useState<User[]>([]);
    const [orders, setOrders] = useState<OrderWithId[]>([]);
    const [ordersLoading, setOrdersLoading] = useState<boolean>(true);
    const [activeTab, setActiveTab] = useState<AdminTab>('Products');
    const [selectedOrder, setSelectedOrder] = useState<{ order: OrderWithId; customerName?: string } | null>(null);
    const [pendingDelete, setPendingDelete] = useState<{ id: string; title: string } | null>(null);
    const [deleting, setDeleting] = useState(false);

    // Order filtering & search
    const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
    const [searchQuery, setSearchQuery] = useState('');

    const navigate = useNavigate();

    useEffect(() => {
        let cancelled = false;
        const loadAdminData = async () => {
            setOrdersLoading(true);
            try {
                const [userSnap, orderSnap] = await Promise.all([
                    getDocs(collection(fireDB, 'users')),
                    getDocs(collection(fireDB, 'orders')),
                ]);
                if (cancelled) return;

                const userList: User[] = userSnap.docs.map(s => {
                    const data = s.data() as Omit<User, 'id'>;
                    return { id: s.id, ...data };
                });
                setUsers(userList);
                setTotalUsers(userList.length);

                const orderList: OrderWithId[] = orderSnap.docs.map(d => ({
                    id: d.id,
                    ...(d.data() as Order),
                }));
                orderList.sort((a, b) => normalizeOrder(b).placedAtMs - normalizeOrder(a).placedAtMs);
                setOrders(orderList);

                const totalPaise = orderList.reduce((sum, o) => {
                    const norm = normalizeOrder(o);
                    return norm.status === 'paid' ? sum + norm.amountPaise : sum;
                }, 0);
                setTotalSales(totalPaise / 100);
            } catch {
                toast.error('Failed to load admin records.');
            } finally {
                if (!cancelled) setOrdersLoading(false);
            }
        };

        void loadAdminData();
        return () => {
            cancelled = true;
        };
    }, [setTotalSales, setTotalUsers]);

    const userMap = useMemo(() => {
        const map = new Map<string, { name?: string; email?: string; phone?: string }>();
        for (const u of users) {
            const entry = { name: u.name, email: u.email, phone: u.phone };
            map.set(u.id, entry);
            if (u.uid) map.set(u.uid, entry);
        }
        return map;
    }, [users]);

    const normalizedOrders = useMemo(
        () => orders.map(o => normalizeOrder(o, userMap)),
        [orders, userMap],
    );

    const statusCounts = useMemo(() => {
        const counts: Record<'all' | OrderStatus, number> = {
            all: normalizedOrders.length,
            paid: 0,
            pending: 0,
            failed: 0,
        };
        for (const o of normalizedOrders) {
            counts[o.status] += 1;
        }
        return counts;
    }, [normalizedOrders]);

    const filteredOrders = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return normalizedOrders.filter(o => {
            if (statusFilter !== 'all' && o.status !== statusFilter) return false;
            if (!q) return true;
            return (
                o.id.toLowerCase().includes(q) ||
                (o.customerName?.toLowerCase().includes(q) ?? false) ||
                (o.customerEmail?.toLowerCase().includes(q) ?? false) ||
                (o.customerPhone?.toLowerCase().includes(q) ?? false) ||
                (o.paymentId?.toLowerCase().includes(q) ?? false)
            );
        });
    }, [normalizedOrders, searchQuery, statusFilter]);

    // 20/50/100 rows per page for every table.
    const productPagination = usePagination(products);
    const userPagination = usePagination(users);
    const orderPagination = usePagination(filteredOrders);

    const confirmDeleteProduct = async () => {
        if (!pendingDelete) return;
        setDeleting(true);
        const { id } = pendingDelete;
        const prod = products.find(p => p.id === id);

        try {
            if (prod?.imageUrl.length) {
                await Promise.allSettled(
                    prod.imageUrl.map(url => {
                        const parts = url.split('/o/')[1];
                        if (!parts) return Promise.resolve();
                        const storagePath = decodeURIComponent(parts.split('?')[0]);
                        return deleteObject(ref(storage, storagePath));
                    }),
                );
            }
            await deleteDoc(doc(fireDB, 'products', id));
            toast.success('Product deleted');
            setPendingDelete(null);
            await loadProducts();
        } catch {
            toast.error('Failed to delete product');
        } finally {
            setDeleting(false);
        }
    };

    return (
        <Card className="overflow-hidden">
            {/* Tab Bar */}
            <div
                role="tablist"
                aria-label="Admin sections"
                className="flex flex-wrap items-center gap-2 border-b border-line bg-surface-alt px-4 pt-3 sm:px-6"
            >
                {ADMIN_TABS.map(tab => {
                    const isActive = activeTab === tab;
                    const count =
                        tab === 'Products'
                            ? products.length
                            : tab === 'Users'
                              ? users.length
                              : orders.length;
                    return (
                        <button
                            key={tab}
                            role="tab"
                            type="button"
                            aria-selected={isActive}
                            onClick={() => setActiveTab(tab)}
                            className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
                                isActive
                                    ? 'border-accent text-accent'
                                    : 'border-transparent text-content-muted hover:text-content-strong'
                            }`}
                        >
                            <span>{tab}</span>
                            <span className="rounded-full bg-surface px-2 py-0.5 font-mono text-xs text-content-muted">
                                {count}
                            </span>
                        </button>
                    );
                })}
            </div>

            <div className="p-4 sm:p-6">
                {/* PRODUCTS TAB */}
                {activeTab === 'Products' && (
                    <div
                        role="region"
                        aria-label="Catalog products table"
                        className="rounded-xl border border-line"
                    >
                        <div className="table-region">
                        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                            <thead className="sticky top-0 z-10 border-b border-line bg-surface-alt text-xs font-semibold uppercase tracking-wider text-content-muted">
                                <tr>
                                    <th className="px-4 py-3">Product</th>
                                    <th className="px-4 py-3">Category</th>
                                    <th className="px-4 py-3">Tags</th>
                                    <th className="px-4 py-3 text-right">Price</th>
                                    <th className="px-4 py-3 text-center">Status</th>
                                    <th className="px-4 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-line">
                                {productPagination.pageItems.map(p => (
                                    <tr
                                        key={p.id}
                                        onClick={() =>
                                            navigate(`/productInfo/${p.id}`, { state: { product: p } })
                                        }
                                        className="cursor-pointer transition-colors hover:bg-surface-alt/70"
                                    >
                                        <td className="px-4 py-3">
                                            <div className="font-medium text-content-strong">{p.title}</div>
                                            <div className="font-mono text-xs text-content-muted">
                                                #{p.id}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-content">{p.category}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap gap-1">
                                                {p.tags.slice(0, 3).map(tag => (
                                                    <Badge key={tag} variant="outline">
                                                        {tag}
                                                    </Badge>
                                                ))}
                                                {p.tags.length > 3 && (
                                                    <Badge variant="outline">+{p.tags.length - 3}</Badge>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-right font-mono font-semibold text-content-strong">
                                            ₹{p.price.toLocaleString('en-IN')}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {p.outOfStock ? (
                                                <Badge variant="highlight">Out of Stock</Badge>
                                            ) : p.comingSoon ? (
                                                <Badge variant="warning">Coming Soon</Badge>
                                            ) : (
                                                <Badge variant="success">Active</Badge>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="inline-flex items-center justify-end gap-2">
                                                <button
                                                    type="button"
                                                    aria-label={`Edit ${p.title}`}
                                                    onClick={e => {
                                                        e.stopPropagation();
                                                        void navigate(`/update-product/${p.id}`, {
                                                            state: { product: p },
                                                        });
                                                    }}
                                                    className="rounded-lg p-2 text-accent transition-colors hover:bg-surface"
                                                >
                                                    <FiEdit size={16} />
                                                </button>
                                                <button
                                                    type="button"
                                                    aria-label={`Delete ${p.title}`}
                                                    onClick={e => {
                                                        e.stopPropagation();
                                                        if (p.id) {
                                                            setPendingDelete({ id: p.id, title: p.title });
                                                        }
                                                    }}
                                                    className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
                                                >
                                                    <FiTrash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        </div>
                        <Pagination {...productPagination} itemLabel="products" />
                    </div>
                )}

                {/* USERS TAB */}
                {activeTab === 'Users' && (
                    <div
                        role="region"
                        aria-label="Registered users table"
                        className="rounded-xl border border-line"
                    >
                        <div className="table-region">
                        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                            <thead className="sticky top-0 z-10 border-b border-line bg-surface-alt text-xs font-semibold uppercase tracking-wider text-content-muted">
                                <tr>
                                    <th className="px-4 py-3">User ID</th>
                                    <th className="px-4 py-3">Name</th>
                                    <th className="px-4 py-3">Email</th>
                                    <th className="px-4 py-3">Phone</th>
                                    <th className="px-4 py-3 text-center">Role</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-line">
                                {userPagination.pageItems.map(u => (
                                    <tr key={u.id} className="transition-colors hover:bg-surface-alt/70">
                                        <td className="px-4 py-3 font-mono text-xs text-content-muted">
                                            {u.id}
                                        </td>
                                        <td className="px-4 py-3 font-medium text-content-strong">
                                            {u.name || '—'}
                                        </td>
                                        <td className="px-4 py-3 text-content">{u.email || '—'}</td>
                                        <td className="px-4 py-3 font-mono text-xs text-content">
                                            {u.phone || '—'}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <Badge variant={u.role === 'admin' ? 'default' : 'outline'}>
                                                {u.role}
                                            </Badge>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        </div>
                        <Pagination {...userPagination} itemLabel="users" />
                    </div>
                )}

                {/* ORDERS TAB */}
                {activeTab === 'Orders' && (
                    <div className="space-y-4">
                        {/* Filter & Search Bar */}
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div className="flex flex-wrap items-center gap-1.5">
                                {(['all', ...ORDER_STATUSES] as const).map(st => {
                                    const active = statusFilter === st;
                                    return (
                                        <button
                                            key={st}
                                            type="button"
                                            onClick={() => {
                                    setStatusFilter(st);
                                    orderPagination.setPage(1);
                                }}
                                            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                                                active
                                                    ? 'bg-indigo-dye-700 text-white dark:bg-indigo-dye-500 dark:text-charcoal-950'
                                                    : 'border border-line bg-surface text-content hover:bg-surface-alt'
                                            }`}
                                        >
                                            <span>{st}</span>
                                            <span className="font-mono opacity-80">
                                                ({statusCounts[st]})
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="relative w-full sm:w-72">
                                <FiSearch
                                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-content-muted"
                                    aria-hidden
                                />
                                <Input
                                    type="search"
                                    value={searchQuery}
                                    onChange={e => {
                                        setSearchQuery(e.target.value);
                                        orderPagination.setPage(1);
                                    }}
                                    placeholder="Search order ID, customer, phone…"
                                    aria-label="Search orders"
                                    className="h-9 pl-9 text-xs"
                                />
                            </div>
                        </div>

                        {ordersLoading ? (
                            <div className="py-12 text-center text-sm text-content-muted">
                                Loading orders…
                            </div>
                        ) : filteredOrders.length === 0 ? (
                            <div className="rounded-xl border border-line bg-surface py-12 text-center text-sm text-content-muted">
                                No orders match the selected filter.
                            </div>
                        ) : (
                            <div
                                        role="region"
                                aria-label="Customer orders table"
                                className="rounded-xl border border-line"
                            >
                                <div className="table-region">
                                <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                                    <thead className="sticky top-0 z-10 border-b border-line bg-surface-alt text-xs font-semibold uppercase tracking-wider text-content-muted">
                                        <tr>
                                            <th className="px-4 py-3">Order ID</th>
                                            <th className="px-4 py-3">Customer</th>
                                            <th className="px-4 py-3">Placed At</th>
                                            <th className="px-4 py-3 text-center">Items</th>
                                            <th className="px-4 py-3 text-right">Amount</th>
                                            <th className="px-4 py-3 text-center">Status</th>
                                            <th className="px-4 py-3">Payment ID</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-line">
                                        {orderPagination.pageItems.map(o => {
                                            const dateStr = o.placedAtDate
                                                ? o.placedAtDate.toLocaleDateString('en-IN', {
                                                      day: 'numeric',
                                                      month: 'short',
                                                      year: 'numeric',
                                                  })
                                                : '—';

                                            return (
                                                <tr
                                                    key={o.id}
                                                                                onClick={() =>
                                                        setSelectedOrder({
                                                            order: o.raw,
                                                            customerName: o.customerName ?? undefined,
                                                        })
                                                    }
                                                    onKeyDown={e => {
                                                        if (e.key === 'Enter' || e.key === ' ') {
                                                            e.preventDefault();
                                                            setSelectedOrder({
                                                                order: o.raw,
                                                                customerName: o.customerName ?? undefined,
                                                            });
                                                        }
                                                    }}
                                                    className="cursor-pointer transition-colors hover:bg-surface-alt/80"
                                                >
                                                    <td className="px-4 py-3 font-mono text-xs font-medium text-content-strong">
                                                        {o.id}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="font-medium text-content-strong">
                                                            {o.customerName ?? 'Guest / Unlinked'}
                                                        </div>
                                                        {(o.customerPhone || o.customerEmail) && (
                                                            <div className="text-xs text-content-muted">
                                                                {o.customerPhone ?? o.customerEmail}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-xs text-content">
                                                        {dateStr}
                                                    </td>
                                                    <td className="px-4 py-3 text-center font-mono text-xs text-content">
                                                        {o.totalItemsCount}
                                                    </td>
                                                    <td className="px-4 py-3 text-right font-mono font-semibold text-content-strong">
                                                        ₹{o.amountRupees.toLocaleString('en-IN')}
                                                    </td>
                                                    <td className="px-4 py-3 text-center">
                                                        <Badge variant={statusBadgeVariant(o.status)}>
                                                            {o.status.toUpperCase()}
                                                        </Badge>
                                                    </td>
                                                    <td className="px-4 py-3 font-mono text-xs text-content-muted">
                                                        {o.paymentId ?? 'N/A'}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                                </div>
                                <Pagination {...orderPagination} itemLabel="orders" />
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Order Details Modal (Portal + <dialog>) */}
            {selectedOrder && (
                <OrderDetailsModal
                    order={selectedOrder.order}
                    customerName={selectedOrder.customerName}
                    onClose={() => setSelectedOrder(null)}
                />
            )}

            {/* Delete Product Confirmation Modal (Portal + <dialog>) */}
            <Modal
                open={Boolean(pendingDelete)}
                onClose={() => !deleting && setPendingDelete(null)}
                title="Delete Product?"
                subtitle={pendingDelete ? `This will permanently remove "${pendingDelete.title}".` : undefined}
                maxWidthClass="max-w-md"
                className="admin-surface"
                footer={
                    <>
                        <Button
                            variant="secondary"
                            size="sm"
                            disabled={deleting}
                            onClick={() => setPendingDelete(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="danger"
                            size="sm"
                            loading={deleting}
                            onClick={confirmDeleteProduct}
                        >
                            Delete Product
                        </Button>
                    </>
                }
            >
                <p className="text-sm text-content">
                    Are you sure you want to delete{' '}
                    <strong className="text-content-strong">{pendingDelete?.title}</strong> and its
                    associated storage images? This action cannot be undone.
                </p>
            </Modal>
        </Card>
    );
};

export default DashboardTab;