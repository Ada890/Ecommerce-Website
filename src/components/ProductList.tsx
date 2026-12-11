import React, { useContext } from 'react';
import MyContext from '@context/myContext';
import { ProductCard } from './ProductCard';
import { sections } from '../constants/constants.ts';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorState, ProductGridSkeleton } from '@/components/ui/PageState';

const ProductList: React.FC = () => {
    const { products, productsLoading, productsError, loadProducts } = useContext(MyContext);

    if (productsLoading) {
        return (
            <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
                {[0, 1].map(section => (
                    <div key={section}>
                        <div className="mb-5 h-8 w-52 animate-pulse rounded-lg bg-khadi-200 motion-reduce:animate-none dark:bg-charcoal-800" />
                        <ProductGridSkeleton count={4} />
                    </div>
                ))}
            </div>
        );
    }

    if (productsError) {
        return (
            <ErrorState
                title={productsError}
                message="Please check your connection and try again."
                onRetry={loadProducts}
                className="py-24"
            />
        );
    }

    if (!products || products.length === 0) {
        return (
            <EmptyState
                title="No products yet"
                message="Our weavers are busy at the loom — check back soon."
                className="py-24"
            />
        );
    }

    return (
        <div className="space-y-2">
            {sections.map(sec => {
                const filtered = products.filter(p => p.tags?.includes(sec.tag));
                if (!filtered.length) return null;

                return (
                    <section key={sec.tag} className="texture-weave px-4 py-10 sm:px-6 lg:px-8">
                        <div className="mx-auto max-w-7xl">
                            <div className="mb-6 flex items-end justify-between gap-4">
                                {/* The short rule under the title grows to the
                                    heading's full width on hover/focus. */}
                                <div className="group w-fit">
                                    <h2 className="font-display text-2xl font-bold tracking-tight text-content-strong sm:text-3xl">
                                        {sec.title}
                                    </h2>
                                    <div
                                        aria-hidden
                                        className="mt-2 h-1 w-16 rounded-full bg-sindoor-600 transition-[width] duration-300 ease-out group-hover:w-full motion-reduce:transition-none"
                                    />
                                </div>
                                <Link
                                    to={`/category/${sec.tag}`}
                                    className="shrink-0 text-sm font-semibold text-accent transition-colors hover:text-accent-strong hover:underline"
                                >
                                    View all &rarr;
                                </Link>
                            </div>

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                                {filtered.slice(0, 8).map(prod => (
                                    <ProductCard key={prod.id} product={prod} />
                                ))}
                            </div>
                        </div>
                    </section>
                );
            })}
        </div>
    );
};

export default ProductList;