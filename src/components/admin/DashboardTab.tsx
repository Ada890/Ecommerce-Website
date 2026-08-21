import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MyContext from '@context/myContext.ts';
import { collection, deleteDoc, doc, getDocs } from 'firebase/firestore';
import { fireDB, storage } from '@/firebase/FirebaseConfig.tsx';
import { type User, type Order } from '@/types/type.ts';
import toast from 'react-hot-toast';
import { FiEdit, FiTrash2 } from 'react-icons/fi';
import { type DashboardTabProps } from '@/types/type.ts';
import { ref, deleteObject } from 'firebase/storage';
import OrderDetailsModal from '@components/OrderDetailsModal';

const tabOptions = ['Products', 'Users', 'Orders'];

const DashboardTab: React.FC<DashboardTabProps> = ({ setTotalProducts, setTotalUsers, setTotalSales }) => {
    const { mode, products, loadProducts } = useContext(MyContext);
    const [users, setUsers] = useState<User[]>([]);
    const [orders, setOrders] = useState<(Order & { id: string })[]>([]);
    const [activeTab, setActiveTab] = useState<string>('Products');
    const [selectedOrder, setSelectedOrder] = useState<Order & { id: string } | null>(null);
    const navigate = useNavigate();

    const textClass = mode === 'dark' ? 'text-white' : 'text-gray-900';

    useEffect(() => {
        setTotalProducts(products.length);
    }, [products, setTotalProducts]);

    useEffect(() => {
        (async () => {
            const userSnap = await getDocs(collection(fireDB, 'users'));
            const userList: User[] = [];
            userSnap.forEach(s => userList.push({ id: s.id, ...(s.data() as Omit<User, 'id'>) }));
            setUsers(userList);
            setTotalUsers(userList.length);
        })();
    }, [setTotalUsers]);

    useEffect(() => {
        if (activeTab !== 'Orders') return;
        (async () => {
            const orderSnap = await getDocs(collection(fireDB, 'orders'));
            const list: (Order & { id: string })[] = [];
            orderSnap.forEach(d => list.push({ id: d.id, ...(d.data() as Order) }));

            list.sort((a, b) => {
                const aTime = a.placedAt?.seconds ?? 0;
                const bTime = b.placedAt?.seconds ?? 0;
                return bTime - aTime;
            });

            setOrders(list);
            const totalPaise = list
                .filter(o => o.razorpayOrder.status === 'paid')
                .reduce((sum, o) => {
                    const amt = Number(o.paymentInfo.amount ?? o.razorpayOrder?.amount ?? 0);
                    return sum + (isNaN(amt) ? 0 : amt);
                }, 0);

            setTotalSales(totalPaise / 100);
        })();
    }, [activeTab, setTotalSales]);


    const handleDelete = async (id: string, title: string) => {
        if (!window.confirm(`Delete "${title}"?`)) return;
        const prod = products.find(p => p.id === id);
        if (prod?.imageUrl?.length) {
            try {
                await Promise.all(
                    prod.imageUrl.map(url => {
                        const path = decodeURIComponent(url.split('/o/')[1].split('?')[0]);
                        return deleteObject(ref(storage, path));
                    })
                );
            } catch (err) {
                console.error('Failed to delete some images:', err);
                toast.error('Could not remove all images');
            }
        }
        await deleteDoc(doc(fireDB, 'products', id));
        toast.success('Deleted');
        await loadProducts();
    };

    return (
        <div>
            <div className="flex flex-wrap justify-center gap-2 border-b">
                {tabOptions.map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 text-sm sm:text-base font-medium rounded-t ${
                            activeTab === tab
                                ? 'border-b-2 border-blue-500 text-blue-600'
                                : 'text-gray-600'
                        }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            <div className="mt-4">
                {activeTab === 'Products' && (
                    <div className="overflow-x-auto">
                        <table className={`min-w-[600px] w-full align-middle ${textClass}`}>
                            <thead>
                            <tr className="border-b">
                                <th className="py-2">ID</th>
                                <th className="py-2">Title</th>
                                <th className="py-2">Tags</th>
                                <th className="py-2">Price</th>
                                <th className="py-2">Actions</th>
                            </tr>
                            </thead>
                            <tbody>
                            {products.map(p => (
                                <tr
                                    key={p.id}
                                    onClick={() => navigate(`/productInfo/${p.id}`, { state: { product: p } })}
                                    className="hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
                                >
                                    <td className="py-2">{p.id}</td>
                                    <td className="py-2">{p.title}</td>
                                    <td className="py-2 text-sm">{p.tags.join(', ')}</td>
                                    <td className="py-2">₹ {p.price.toLocaleString('en-IN')}</td>
                                    <td className="py-2 flex items-center gap-3">
                                        <button
                                            onClick={e => {
                                                e.stopPropagation();
                                                navigate(`/update-product/${p.id}`, { state: { product: p } });
                                            }}
                                            className="text-blue-500 hover:text-blue-700 text-lg"
                                        >
                                            <FiEdit />
                                        </button>
                                        <button
                                            onClick={e => {
                                                e.stopPropagation();
                                                handleDelete(p.id!, p.title);
                                            }}
                                            className="text-red-500 hover:text-red-700 text-lg"
                                        >
                                            <FiTrash2 />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'Users' && (
                    <div className="overflow-x-auto">
                        <table className={`min-w-[600px] w-full align-middle ${textClass}`}>
                            <thead>
                            <tr className="border-b">
                                <th className="py-2">ID</th>
                                <th className="py-2">Name</th>
                                <th className="py-2">Email</th>
                                <th className="py-2">Role</th>
                            </tr>
                            </thead>
                            <tbody>
                            {users.map(u => (
                                <tr key={u.id} className="hover:bg-gray-100 dark:hover:bg-gray-700">
                                    <td className="py-2">{u.id}</td>
                                    <td className="py-2">{u.name}</td>
                                    <td className="py-2">{u.email}</td>
                                    <td className="py-2">{u.role}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'Orders' && (
                    <div className="overflow-x-auto">
                        <table className={`min-w-[600px] w-full align-middle ${textClass}`}>
                            <thead>
                            <tr className="border-b">
                                <th className="py-2">ID</th>
                                <th className="py-2">Name</th>
                                <th className="py-2">Amount</th>
                                <th className="py-2">Status</th>
                                <th className="py-2">Payment ID</th>
                            </tr>
                            </thead>
                            <tbody>
                            {orders.map(o => {
                                const isPaid = o.razorpayOrder.status === 'paid';
                                const amountPaise = o.paymentInfo.amount ?? o.razorpayOrder?.amount ?? 0;
                                return (
                                    <tr
                                        key={o.id}
                                        className={`cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 ${
                                            isPaid ? '' : 'bg-red-50 dark:bg-red-900/30'
                                        }`}
                                        onClick={() => setSelectedOrder(o)}
                                    >
                                        <td className="py-2 text-center">{o.id}</td>
                                        <td className="py-2 text-center">{'—'}</td>
                                        <td className="py-2 text-center">
                                            ₹{(Number(amountPaise) / 100).toLocaleString('en-IN')}
                                        </td>
                                        <td className="py-2 text-center font-semibold">
                    <span
                        className={`px-2 py-1 rounded text-xs ${
                            isPaid
                                ? 'bg-green-100 text-green-700 dark:bg-green-800 dark:text-green-200'
                                : 'bg-red-100 text-red-700 dark:bg-red-800 dark:text-red-200'
                        }`}
                    >
                        {isPaid ? 'SUCCESS' : 'FAILED'}
                    </span>
                                        </td>
                                        <td className="py-2 text-center">
                                            {o.paymentInfo.paymentId ?? 'N/A'}
                                        </td>
                                    </tr>
                                );
                            })}
                            </tbody>

                        </table>
                    </div>
                )}
            </div>

            {selectedOrder && (
                <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)}/>
            )}
        </div>
    );
};

export default DashboardTab;
