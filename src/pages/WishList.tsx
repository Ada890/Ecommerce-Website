import React, {useContext, useEffect} from 'react';
import { getStoredUser } from '@/utility/getStoredUser';
import Layout from '@components/Layout';
import MyContext from '@context/myContext';
import { ProductCard } from '@components/ProductCard';
import Loader from '@components/Loader';
import { useWishlistContext } from '@/context/WishlistContext';
import { useNavigate } from 'react-router-dom';
import { FaRegSadTear } from 'react-icons/fa';
import { usePageMeta } from '@/hooks/usePageMeta';

const WishList: React.FC = () => {
    usePageMeta('Wishlist — NavBharat Khadi', 'Your saved khadi favourites.', { noindex: true });
    const { products } = useContext(MyContext);
    const navigate = useNavigate();

    const stored = getStoredUser();
    const uid = stored?.uid || null;
    const name = stored?.name || 'User';

    // Destructure loading flag from the hook
    const { wishlist, loading } = useWishlistContext();

    useEffect(() => {
        if (!uid) {
            void navigate('/login');
        }
    }, [uid, navigate]);

    // Show loader while wishlist is being fetched/filtered
    if (loading) {
        return (
            <Layout>
                <div className="flex min-h-[60vh] items-center justify-center bg-surface p-6">
                    <Loader label="Loading your wishlist" />
                </div>
            </Layout>
        );
    }

    // Filter products once wishlist is loaded
    const likedProducts = products.filter(p => p.id && wishlist.includes(p.id));

    return (
        <Layout>
            <div className="min-h-[60vh] bg-surface py-6">
                {/* Same max-width and gutters as the header. */}
                <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
                    <header className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
                        <h1 className="font-display text-2xl font-bold tracking-tight text-content-strong">
                            {name}'s Wishlist
                        </h1>
                        <span className="text-sm text-content-muted">
                            {likedProducts.length} saved
                        </span>
                    </header>

                    {likedProducts.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 text-content-muted">
                            <FaRegSadTear className="mb-4 text-6xl text-sindoor-400" />
                            <p className="mb-4 text-lg">
                                Your wishlist is empty... time to fall in love with something new!
                            </p>
                            <button
                                onClick={() => navigate('/allproducts')}
                                className="rounded-xl bg-accent px-5 py-2.5 font-semibold text-white shadow-sm transition-colors hover:bg-accent-strong"
                            >
                                Browse Products
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {likedProducts.map(product => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default WishList;





