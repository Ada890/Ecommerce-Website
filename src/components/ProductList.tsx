import React, { useContext } from 'react';
import MyContext from '@context/myContext';
import { ProductCard } from './ProductCard';
import { sections } from '../constants/constants.ts';
import { Link } from 'react-router-dom';

export const ProductList: React.FC = () => {
    const { products, productsLoading, productsError, loadProducts } = useContext(MyContext);

    if (productsLoading) {
        return (
            <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8" aria-busy="true" aria-label="Loading products">
                {[0, 1].map(section => (
                    <div key={section}>
                        <div className="mb-5 h-8 w-52 animate-pulse rounded-lg bg-khadi-200 dark:bg-charcoal-800" />
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                            {[0, 1, 2, 3].map(i => (
                                <div key={i} className="overflow-hidden rounded-card border border-line bg-surface-raised shadow-card">
                                    <div className="aspect-square w-full animate-pulse bg-khadi-100 dark:bg-charcoal-900 md:aspect-[4/3]" />
                                    <div className="space-y-2 p-4">
                                        <div className="h-4 w-3/4 animate-pulse rounded bg-khadi-200 dark:bg-charcoal-800" />
                                        <div className="h-3 w-full animate-pulse rounded bg-khadi-100 dark:bg-charcoal-900" />
                                        <div className="h-5 w-20 animate-pulse rounded bg-khadi-200 dark:bg-charcoal-800" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (productsError) {
        return (
            <div className="flex flex-col items-center justify-center px-4 py-24 text-center">
                <p className="font-display text-xl font-semibold text-content-strong">{productsError}</p>
                <button
                    onClick={loadProducts}
                    className="mt-4 rounded-xl bg-indigo-dye-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-dye-800 dark:bg-indigo-dye-500 dark:text-charcoal-950 dark:hover:bg-indigo-dye-400"
                >
                    Try Again
                </button>
            </div>
        );
    }

    if (!products || products.length === 0) {
        return (
            <div className="px-4 py-24 text-center">
                <p className="font-display text-2xl font-semibold text-content-strong">No products yet</p>
                <p className="mt-2 text-content-muted">Our weavers are busy at the loom — check back soon.</p>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            {sections.map(sec => {
                const filtered = products.filter(p => p.tags?.includes(sec.tag));
                if (!filtered.length) return null;

                return (
                    <section key={sec.tag} className={`texture-weave px-4 py-10 sm:px-6 lg:px-8 ${''}`}>
                        <div className="mx-auto max-w-7xl">
                            <div className="mb-6 flex items-end justify-between gap-4">
                                <div>
                                    <h2 className="font-display text-2xl font-bold tracking-tight text-content-strong sm:text-3xl">
                                        {sec.title}
                                    </h2>
                                    <div aria-hidden className="mt-2 h-1 w-16 rounded-full bg-sindoor-600" />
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
