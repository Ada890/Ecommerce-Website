import React, { useContext } from 'react';
import { Tab } from '@headlessui/react';
import MyContext from '@context/myContext';
import { products, users, orders } from '../constants';
import { Product } from '../types/type';

const DashboardTab: React.FC = () => {
    const { mode } = useContext(MyContext);
    const tableTextClass = mode === 'dark' ? 'text-white' : 'text-gray-900';

    const truncateDescription = (desc: string) => {
        const words = desc.split(' ');
        return words.length > 3 ? words.slice(0, 3).join(' ') + '...' : desc;
    };

    return (
        <div className="mt-4">
            <Tab.Group>
                <Tab.List className="flex justify-center space-x-4 border-b">
                    {['Products', 'Users', 'Orders'].map((tabName) => (
                        <Tab key={tabName} className={({ selected }) =>
                            `py-2 px-4 font-semibold ${
                                selected
                                    ? 'border-b-2 border-blue-600 text-blue-600'
                                    : 'text-gray-600'
                            }`
                        }>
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
                                <th className="py-2">Description</th>
                                <th className="py-2">Price</th>
                            </tr>
                            </thead>
                            <tbody>
                            {products.map((product: Product) => (
                                <tr key={product.id} className="hover:bg-gray-100 dark:hover:bg-gray-700">
                                    <td className="py-2">{product.id}</td>
                                    <td className="py-2">{product.title}</td>
                                    <td className="py-2">{truncateDescription(product.description)}</td>
                                    <td className="py-2">₹ {product.price.toLocaleString('en-IN')}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </Tab.Panel>

                    <Tab.Panel className="mt-4 overflow-x-auto">
                        <table className={`w-full text-left ${tableTextClass}`}>
                            <thead>
                            <tr>
                                <th className="py-2">ID</th>
                                <th className="py-2">Name</th>
                                <th className="py-2">Address</th>
                                <th className="py-2">Pincode</th>
                                <th className="py-2">Phone</th>
                            </tr>
                            </thead>
                            <tbody>
                            {users.map((user) => (
                                <tr key={user.id} className="hover:bg-gray-100 dark:hover:bg-gray-700">
                                    <td className="py-2">{user.id}</td>
                                    <td className="py-2">{user.name}</td>
                                    <td className="py-2">{user.address}</td>
                                    <td className="py-2">{user.pincode}</td>
                                    <td className="py-2">{user.phone}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </Tab.Panel>

                    <Tab.Panel className="mt-4 overflow-x-auto">
                        <table className={`w-full text-left ${tableTextClass}`}>
                            <thead>
                            <tr>
                                <th className="py-2">Order ID</th>
                                <th className="py-2">User</th>
                                <th className="py-2">Total</th>
                                <th className="py-2">Date</th>
                            </tr>
                            </thead>
                            <tbody>
                            {orders.map((order) => (
                                <tr key={order.id} className="hover:bg-gray-100 dark:hover:bg-gray-700">
                                    <td className="py-2">{order.id}</td>
                                    <td className="py-2">{order.user}</td>
                                    <td className="py-2">₹ {order.total.toLocaleString('en-IN')}</td>
                                    <td className="py-2">{order.date}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </Tab.Panel>
                </Tab.Panels>
            </Tab.Group>
        </div>
    );
};

export default DashboardTab;
