import React, {useContext, useState} from 'react';
import { Link } from 'react-router-dom';
import Layout from '@components/Layout';
import {
    FaBoxOpen,
    FaUserAlt,
    FaRegMoneyBillAlt,
    FaPlusCircle
} from 'react-icons/fa';
import { orders } from '../../constants';
import DashboardTab from '@components/admin/DashboardTab.tsx';
import MyContext from '@context/myContext';

const Dashboard: React.FC = () => {
    const { mode } = useContext(MyContext);

    const [totalProducts, setTotalProducts] = useState<number>(0);
    const [totalUsers, setTotalUsers] = useState<number>(0);
    const totalSales    = orders.reduce((acc, order) => acc + order.total, 0);

    const summaryCardClass =
        mode === 'dark'
            ? 'bg-gray-800 text-white'
            : 'bg-white text-gray-900';


    return (
        <Layout>
            <div className="max-w-7xl mx-auto px-4 py-6">

                {/* Page Title */}
                <h2 className={`text-2xl font-bold mb-6 ${
                        mode === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                    Dashboard
                </h2>

                {/* Top Summary Cards */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
                    <div
                        className={`w-full sm:w-auto p-6 rounded-lg shadow-inner ${summaryCardClass} flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left`}
                    >
                        <FaBoxOpen className="text-3xl mb-2 sm:mb-0 sm:mr-4"/>
                        <div>
                            <p className="text-sm">Total Products</p>
                            <p className="text-2xl font-bold">{totalProducts}</p>
                        </div>
                    </div>

                    <div
                        className={`w-full sm:w-auto p-6 rounded-lg shadow-inner ${summaryCardClass} flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left`}
                    >
                        <FaUserAlt className="text-3xl mb-2 sm:mb-0 sm:mr-4"/>
                        <div>
                            <p className="text-sm">Total Users</p>
                            <p className="text-2xl font-bold">{totalUsers}</p>
                        </div>
                    </div>

                    <div
                        className={`w-full sm:w-auto p-6 rounded-lg shadow-inner ${summaryCardClass} flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left`}
                    >
                        <FaRegMoneyBillAlt className="text-3xl mb-2 sm:mb-0 sm:mr-4"/>
                        <div>
                            <p className="text-sm">Total Sales</p>
                            <p className="text-2xl font-bold">
                                ₹ {totalSales.toLocaleString('en-IN')}
                            </p>
                        </div>
                    </div>
                </div>

                    {/* Add Product Button (below summary, above tabs) */}
                <div className="flex justify-end mb-6">
                    <Link
                        to="/add-product"
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-md transition text-white ${
                            mode === 'dark'
                                ? 'bg-blue-950 hover:bg-blue-900'
                                : 'bg-blue-800 hover:bg-blue-700'
                        }`}
                    >
                        <FaPlusCircle/>
                        <span>Add Product</span>
                    </Link>
                </div>


                    {/* Dashboard Tabs */}
                <DashboardTab
                    setTotalProducts={setTotalProducts}
                    setTotalUsers={setTotalUsers} />
            </div>
        </Layout>
    );
};

export default Dashboard;
