import React, { useContext } from 'react';
import Layout from '@components/Layout';
import { FaBoxOpen, FaUserAlt, FaRegMoneyBillAlt } from 'react-icons/fa';
import { products, users, orders } from '../../constants';
import DashboardTab from '@components/DashboardTab';
import MyContext from '@context/myContext';

const Dashboard: React.FC = () => {
    const { mode } = useContext(MyContext);

    const totalProducts = products.length;
    const totalUsers = users.length;
    const totalSales = orders.reduce((acc, order) => acc + order.total, 0);

    const summaryCardClass =
        mode === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900';

    return (
        <Layout>
            <div className="max-w-7xl mx-auto px-4 py-6">
                {/* Top Summary Cards - Responsive */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
                    {/* Total Products */}
                    <div
                        className={`w-full sm:w-auto p-6 rounded-lg shadow-inner ${summaryCardClass} flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left`}
                    >
                        <FaBoxOpen className="text-3xl mb-2 sm:mb-0 sm:mr-4"/>
                        <div>
                            <p className="text-sm">Total Products</p>
                            <p className="text-2xl font-bold">{totalProducts}</p>
                        </div>
                    </div>

                    {/* Total Users */}
                    <div
                        className={`w-full sm:w-auto p-6 rounded-lg shadow-inner ${summaryCardClass} flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left`}
                    >
                        <FaUserAlt className="text-3xl mb-2 sm:mb-0 sm:mr-4"/>
                        <div>
                            <p className="text-sm">Total Users</p>
                            <p className="text-2xl font-bold">{totalUsers}</p>
                        </div>
                    </div>

                    {/* Total Sales */}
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

                {/* Dashboard Tabs */}
                <DashboardTab/>
            </div>
        </Layout>
    );
};

export default Dashboard;
