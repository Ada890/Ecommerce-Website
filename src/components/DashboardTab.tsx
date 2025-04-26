import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MyContext from '@context/myContext';
import { collection, deleteDoc, doc, getDocs } from 'firebase/firestore';
import { fireDB } from '@/firebase/FirebaseConfig';
import { Product, User } from '@/types/type';
import toast from 'react-hot-toast';
import { FiEdit, FiTrash2 } from 'react-icons/fi';
import { DashboardTabProps } from '@/types/type';

const tabOptions = ['Products', 'Users', 'Orders'];

const DashboardTab: React.FC<DashboardTabProps> = ({ setTotalProducts, setTotalUsers }) => {
    const { mode } = useContext(MyContext);
    const [activeTab, setActiveTab] = useState<string>('Products');
    const [products, setProducts] = useState<Product[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const navigate = useNavigate();

    const textClass = mode === 'dark' ? 'text-white' : 'text-gray-900';

    useEffect(() => {
        const fetchAll = async () => {
            const prodSnap = await getDocs(collection(fireDB, 'products'));
            const prodList: Product[] = [];
            prodSnap.forEach(s => prodList.push({ id: s.id, ...(s.data() as Omit<Product, 'id'>) }));
            setProducts(prodList);
            setTotalProducts(prodList.length);

            const userSnap = await getDocs(collection(fireDB, 'users'));
            const userList: User[] = [];
            userSnap.forEach(s => userList.push({ id: s.id, ...(s.data() as Omit<User, 'id'>) }));
            setUsers(userList);
            setTotalUsers(userList.length);
        };
        fetchAll();
    }, []);

    const handleDelete = async (id: string, title: string) => {
        if (!window.confirm(`Delete "${title}"?`)) return;
        await deleteDoc(doc(fireDB, 'products', id));
        const updated = products.filter(p => p.id !== id);
        setProducts(updated);
        setTotalProducts(updated.length);
        toast.success('Deleted');
    };

    return (
        <div>
            <div className="flex flex-wrap justify-center gap-2 border-b">
                {tabOptions.map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 text-sm sm:text-base font-medium rounded-t ${activeTab === tab ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-600'}`}
                    >{tab}</button>
                ))}
            </div>

            <div className="mt-4">
                {activeTab === 'Products' && (
                    <div className="overflow-x-auto">
                        <table className={`min-w-[600px] w-full align-middle ${textClass}`}>
                            <thead><tr className="border-b"><th className="py-2 align-middle">ID</th><th className="py-2 align-middle">Title</th><th className="py-2 align-middle">Tags</th><th className="py-2 align-middle">Price</th><th className="py-2 align-middle">Actions</th></tr></thead>
                            <tbody>
                            {products.map(p => (
                                <tr key={p.id} onClick={() => navigate(`/productInfo/${p.id}`)} className="hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer">
                                    <td className="py-2 align-middle">{p.id}</td>
                                    <td className="py-2 align-middle">{p.title}</td>
                                    <td className="py-2 align-middle text-sm">{p.tags.join(', ')}</td>
                                    <td className="py-2 align-middle">₹ {p.price.toLocaleString('en-IN')}</td>
                                    <td className="py-2 align-middle flex items-center gap-3">
                                        <button onClick={e => { e.stopPropagation(); navigate(`/update-product/${p.id}`); }} className="text-blue-500 hover:text-blue-700 text-lg"><FiEdit/></button>
                                        <button onClick={e => { e.stopPropagation(); handleDelete(p.id!, p.title); }} className="text-red-500 hover:text-red-700 text-lg"><FiTrash2/></button>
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
                            <thead><tr className="border-b"><th className="py-2 align-middle">ID</th><th className="py-2 align-middle">Name</th><th className="py-2 align-middle">Email</th><th className="py-2 align-middle">Role</th></tr></thead>
                            <tbody>
                            {users.map(u => (
                                <tr key={u.id} className="hover:bg-gray-100 dark:hover:bg-gray-700">
                                    <td className="py-2 align-middle">{u.id}</td>
                                    <td className="py-2 align-middle">{u.name}</td>
                                    <td className="py-2 align-middle">{u.email}</td>
                                    <td className="py-2 align-middle">{u.role}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'Orders' && <div className="text-center text-gray-400 text-sm sm:text-base">Coming Soon: Orders Table</div>}
            </div>
        </div>
    );
};

export default DashboardTab;