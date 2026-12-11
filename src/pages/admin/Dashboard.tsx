import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '@components/Layout';
import { FaBoxOpen, FaUserAlt, FaRegMoneyBillAlt, FaPlusCircle, FaRupeeSign } from 'react-icons/fa';
import DashboardTab from '@components/admin/DashboardTab';
import MyContext from '@context/myContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { usePageMeta } from '@/hooks/usePageMeta';

const Dashboard: React.FC = () => {
    usePageMeta('Admin Console — NavBharat Khadi', 'Manage inventory, customers, and orders.', { noindex: true });

    const { products, productsLoading } = useContext(MyContext);
    const totalProducts = products.length;

    const [totalUsers, setTotalUsers] = useState<number>(0);
    const [totalSales, setTotalSales] = useState<number>(0);

    return (
        <Layout>
            <div className="admin-surface mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="font-display text-2xl font-bold tracking-tight text-content-strong sm:text-3xl">
                            Store Operations &amp; Admin
                        </h1>
                        <p className="mt-1 text-sm text-content-muted">
                            Monitor paid revenue, customer accounts, and product inventory.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Link to="/custom-payment">
                            <Button variant="secondary" size="md">
                                <FaRupeeSign aria-hidden />
                                <span>Collect Payment</span>
                            </Button>
                        </Link>
                        <Link to="/add-product">
                            <Button size="md">
                                <FaPlusCircle aria-hidden />
                                <span>Add Product</span>
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Top Summary KPIs */}
                <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Card className="flex items-center gap-4 p-5">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-dye-100 text-indigo-dye-700 dark:bg-indigo-dye-900/70 dark:text-indigo-dye-300">
                            <FaBoxOpen className="text-xl" aria-hidden />
                        </span>
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-content-muted">
                                Catalog Products
                            </p>
                            <p className="mt-0.5 font-mono text-2xl font-bold text-content-strong">
                                {productsLoading ? '—' : totalProducts.toLocaleString('en-IN')}
                            </p>
                        </div>
                    </Card>

                    <Card className="flex items-center gap-4 p-5">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sindoor-100 text-sindoor-700 dark:bg-sindoor-900/60 dark:text-sindoor-300">
                            <FaUserAlt className="text-xl" aria-hidden />
                        </span>
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-content-muted">
                                Registered Users
                            </p>
                            <p className="mt-0.5 font-mono text-2xl font-bold text-content-strong">
                                {totalUsers.toLocaleString('en-IN')}
                            </p>
                        </div>
                    </Card>

                    <Card className="flex items-center gap-4 p-5">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300">
                            <FaRegMoneyBillAlt className="text-xl" aria-hidden />
                        </span>
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-content-muted">
                                Settled Revenue
                            </p>
                            <p className="mt-0.5 font-mono text-2xl font-bold text-content-strong">
                                ₹{totalSales.toLocaleString('en-IN')}
                            </p>
                        </div>
                    </Card>
                </div>

                {/* Dashboard Tabs */}
                <DashboardTab setTotalUsers={setTotalUsers} setTotalSales={setTotalSales} />
            </div>
        </Layout>
    );
};

export default Dashboard;