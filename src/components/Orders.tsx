import React, { useContext } from 'react';
import { AiOutlineShoppingCart } from 'react-icons/ai';
import Layout from './Layout.tsx';
import MyContext from "@context/myContext.ts";

const Orders: React.FC = () => {
    const { mode } = useContext(MyContext);

    const textColor = mode === 'dark' ? 'text-gray-100' : 'text-gray-900';
    const iconColor = mode === 'dark' ? 'text-gray-500' : 'text-gray-500';
    const bgColor = mode === 'dark' ? 'bg-gray-800' : 'bg-white';

    return (
        <Layout>
            <div
                className={`${bgColor} ${textColor} flex flex-col items-center justify-center h-full min-h-[60vh] px-4 py-12`}
            >
                <AiOutlineShoppingCart size={64} className={`${iconColor}`} />
                <h2 className="mt-4 text-2xl font-semibold">No Orders Yet</h2>
                <p className="mt-2 text-sm">
                    You haven’t placed any orders. Once you do, they’ll show up here.
                </p>
            </div>
        </Layout>
    );
};

export default Orders;
