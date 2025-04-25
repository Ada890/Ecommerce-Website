import React, { useContext, useEffect, useState } from 'react';
import { Tab } from '@headlessui/react';
import { useNavigate } from 'react-router-dom';
import MyContext from '@context/myContext';
import { collection, deleteDoc, doc, getDocs } from 'firebase/firestore';
import { fireDB } from '@/firebase/FirebaseConfig';
import { Product } from '@/types/type';
import toast from 'react-hot-toast';
import { FiEdit, FiTrash2 } from 'react-icons/fi';
import { DashboardTabProps } from '@/types/type';

const DashboardTab: React.FC<DashboardTabProps> = ({ setTotalProducts }) => {
    const { mode } = useContext(MyContext);
    const [products, setProducts] = useState<Product[]>([]);
    const navigate = useNavigate();

    const tableTextClass = mode === 'dark' ? 'text-white' : 'text-gray-900';

    const fetchProducts = async () => {
        const querySnapshot = await getDocs(collection(fireDB, 'products'));
        const productList: Product[] = [];
        querySnapshot.forEach((docSnap) => {
            // Cast the Firestore data to Product
            const data = docSnap.data() as Product;
            productList.push({
                id: docSnap.id,
                title: data.title,
                description: data.description,
                price: data.price,
                tags: data.tags,
                imageUrl: data.imageUrl,
                time: data.time,
                date: data.date,
            });
        });

        setProducts(productList);
        setTotalProducts(productList.length);
    };

    const handleDelete = async (id: string, title: string) => {
        const confirmDelete = window.confirm(`Are you sure you want to delete "${title}"?`);
        if (!confirmDelete) return;

        try {
            await deleteDoc(doc(fireDB, 'products', id));
            const newList = products.filter(p => p.id !== id);
            setProducts(newList);
            setTotalProducts(newList.length);
            toast.success('Product deleted successfully!');
        } catch (error) {
            console.error(error);
            toast.error('Failed to delete product');
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    return (
        <div className="mt-4">
            <Tab.Group>
                <Tab.List className="flex justify-center space-x-4 border-b">
                    {['Products', 'Users', 'Orders'].map((tabName) => (
                        <Tab
                            key={tabName}
                            className={({ selected }) =>
                                `py-2 px-4 font-semibold ${
                                    selected
                                        ? 'border-b-2 border-blue-600 text-blue-600'
                                        : 'text-gray-600'
                                }`
                            }
                        >
                            {tabName}
                        </Tab>
                    ))}
                </Tab.List>

                <Tab.Panels>
                    <Tab.Panel className="mt-4 overflow-x-auto">
                        <table className={`w-full text-left ${tableTextClass}`}>
                            <thead>
                            <tr>
                                <th className="py-2">ID</th>
                                <th className="py-2">Title</th>
                                <th className="py-2">Tags</th>
                                <th className="py-2">Price</th>
                                <th className="py-2">Actions</th>
                            </tr>
                            </thead>
                            <tbody>
                            {products.map((product) => (
                                <tr
                                    key={product.id}
                                    className="hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
                                    onClick={() => navigate(`/productInfo/${product.id}`)}
                                >
                                    <td className="py-2">{product.id}</td>
                                    <td className="py-2">{product.title}</td>
                                    <td className="py-2 text-sm">
                                        {product.tags.join(', ')}
                                    </td>
                                    <td className="py-2">₹ {product.price.toLocaleString('en-IN')}</td>
                                    <td className="py-2 flex items-center gap-3">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                navigate(`/update-product/${product.id}`);
                                            }}
                                            className="text-blue-500 hover:text-blue-700 text-lg"
                                        >
                                            <FiEdit />
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDelete(product.id!, product.title);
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
                    </Tab.Panel>

                    <Tab.Panel className="mt-4 text-center text-gray-400">
                        Coming Soon: Users Table
                    </Tab.Panel>

                    <Tab.Panel className="mt-4 text-center text-gray-400">
                        Coming Soon: Orders Table
                    </Tab.Panel>
                </Tab.Panels>
            </Tab.Group>
        </div>
    );
};

export default DashboardTab;