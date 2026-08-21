import React, {useContext, useEffect} from 'react';
import { getStoredUser } from '@/utility/getStoredUser';
import Layout from '@components/Layout';
import MyContext from '@context/myContext';
import { ProductCard } from '@components/ProductCard';
import Loader from '@components/Loader';
import { useWishlist } from '@hooks/useWishlist';
import { useNavigate } from 'react-router-dom';
import { FaRegSadTear } from 'react-icons/fa';
import { usePageMeta } from '@/hooks/usePageMeta';

const WishList: React.FC = () => {
    usePageMeta('Wishlist — NavBharat Khadi', 'Your saved khadi favourites.');
    const { mode, products } = useContext(MyContext);
    const navigate = useNavigate();

    const stored = getStoredUser();
    const uid = stored?.uid || null;
    const name = stored?.name || 'User';

    // Destructure loading flag from the hook
    const { wishlist, loading } = useWishlist(uid);

    useEffect(() => {
        if (!uid) {
            navigate('/login');
        }
    }, [uid, navigate]);

    // Show loader while wishlist is being fetched/filtered
    if (loading) {
        return (
            <Layout>
                <main className={`min-h-[60vh] flex items-center justify-center p-6 ${mode === 'dark' ? 'bg-gray-900' : 'bg-gray-100'}`}>
                    <Loader />
                </main>
            </Layout>
        );
    }

    // Filter products once wishlist is loaded
    const likedProducts = products.filter(p => p.id && wishlist.includes(p.id));

    return (
        <Layout>
            <main className={`min-h-[60vh] p-6 ${mode === 'dark' ? 'bg-gray-900' : 'bg-gray-100'}`}>
                <h1 className={`text-2xl font-bold mb-6 ${mode === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {name}'s Wishlist
                </h1>

                {likedProducts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-gray-500 dark:text-gray-400">
                        <FaRegSadTear className="text-6xl mb-4 text-yellow-500 dark:text-yellow-400" />
                        <p className="text-lg mb-4">
                            Your wishlist is empty... time to fall in love with something new!
                        </p>
                        <button
                            onClick={() => navigate('/allproducts')}
                            className="px-5 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                        >
                            Browse Products
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {likedProducts.map(product => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                )}
            </main>
        </Layout>
    );
};

export default WishList;





