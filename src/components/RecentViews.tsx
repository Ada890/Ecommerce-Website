import React, { useContext, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaTimes, FaTrashAlt } from 'react-icons/fa';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import MyContext from '@context/myContext';
import { useAuth } from '@/context/AuthContext';
import { getStoredUser } from '@/utility/getStoredUser';
import { useRecentViews } from '@/hooks/useRecentViews';
import { pruneRecentViews } from '@/utility/recentViews';
import DummyProduct from '@assets/DummyProduct.png';
import { ProductImage } from '@/components/ui/ProductImage';
import { formatINR } from '@/utility/format';
import type { Product } from '@/types/type';

const RecentViewCard: React.FC<{
    product: Product;
    index: number;
    onRemove: () => void;
}> = ({ product, index, onRemove }) => {
    const imageUrl = product.imageUrl?.[0] || DummyProduct;

    return (
        <article
            className="group relative w-[15rem] shrink-0 animate-fade-up overflow-hidden rounded-card border border-line bg-surface-raised shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover motion-reduce:animate-none sm:w-[16rem]"
            style={{ animationDelay: `${index * 45}ms` }}
        >
            <Link
                to={`/productInfo/${product.id}`}
                viewTransition
                className="block focus-visible:outline-offset-[-2px]"
                aria-label={`View ${product.title}`}
            >
                <div className="relative aspect-[4/3] overflow-hidden bg-khadi-100 dark:bg-charcoal-900">
                    <ProductImage src={imageUrl} alt="" />
                    {product.outOfStock && (
                        <span className="absolute left-2 top-2 rounded-md bg-danger px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white dark:text-charcoal-950">
                            Out of stock
                        </span>
                    )}
                </div>
                <div className="p-3.5">
                    <h3 className="truncate font-display text-sm font-semibold text-content-strong">
                        {product.title}
                    </h3>
                    <div className="mt-1 flex items-baseline justify-between gap-2">
                        <span className="text-[11px] font-medium uppercase tracking-wider text-content-muted">
                            {product.category}
                        </span>
                        <span className="font-mono text-sm font-semibold text-content-strong">
                            {formatINR(product.price)}
                        </span>
                    </div>
                </div>
            </Link>

            <button
                type="button"
                onClick={onRemove}
                aria-label={`Remove ${product.title} from recent views`}
                title="Remove from recent views"
                className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-charcoal-950/55 text-[10px] text-white opacity-100 backdrop-blur-sm transition-colors hover:bg-charcoal-950/80 focus-visible:opacity-100 sm:opacity-0 sm:focus-visible:opacity-100 sm:group-hover:opacity-100"
            >
                <FaTimes aria-hidden />
            </button>
        </article>
    );
};

/**
 * Home-page “Recent views” rail, shown directly above Top Collection.
 *
 * Entries are recorded on the product detail page and persisted per user in
 * localStorage. Once the catalogue has loaded successfully, entries whose
 * product was deleted (for example by an admin) are pruned and the user is
 * notified once — a failed catalogue load never touches the list.
 */
const RecentViews: React.FC = () => {
    const { user: authUser } = useAuth();
    const uid = authUser?.uid ?? getStoredUser()?.uid ?? null;
    const { products, productsLoading, productsError } = useContext(MyContext);
    const { entries, removeEntry, clearEntries } = useRecentViews(uid);
    const railRef = useRef<HTMLDivElement | null>(null);

    const scrollRail = (direction: 1 | -1) => {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        railRef.current?.scrollBy({
            left: direction * 320,
            behavior: reduceMotion ? 'auto' : 'smooth',
        });
    };

    // Admin deletions: prune + notify, but only after a successful load.
    useEffect(() => {
        // products.length guard also covers the brief render where the
        // loading flag flips before the transitioned catalogue commits.
        if (productsLoading || productsError || products.length === 0) return;

        const validIds = new Set(
            products.flatMap(product => (product.id ? [product.id] : [])),
        );
        const { removed } = pruneRecentViews(validIds, uid);
        if (removed.length === 0) return;

        const first = removed[0];
        if (removed.length === 1 && first.title) {
            toast.success(
                `“${first.title}” is no longer available and was removed from your recent views.`,
            );
        } else if (removed.length === 1) {
            toast.success('A product from your recent views is no longer available and was removed.');
        } else {
            toast.success(
                `${removed.length} products from your recent views are no longer available and were removed.`,
            );
        }
    }, [products, productsLoading, productsError, uid]);

    const productById = useMemo(
        () => new Map(products.flatMap(product => (product.id ? [[product.id, product] as const] : []))),
        [products],
    );

    const visible = entries.flatMap(entry => {
        const product = productById.get(entry.id);
        return product ? [product] : [];
    });

    if (entries.length === 0) return null;

    const handleClear = () => {
        clearEntries();
        toast.success('Recent views cleared');
    };

    return (
        <section aria-labelledby="recent-views-heading" className="texture-weave px-4 pb-2 pt-10 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
                <div className="mb-5 flex items-end justify-between gap-4">
                    <div>
                        <div className="group w-fit">
                            <h2
                                id="recent-views-heading"
                                className="font-display text-2xl font-bold tracking-tight text-content-strong sm:text-3xl"
                            >
                                Recent views
                            </h2>
                            <div
                                aria-hidden
                                className="mt-2 h-1 w-16 rounded-full bg-sindoor-600 transition-[width] duration-300 ease-out group-hover:w-full motion-reduce:transition-none"
                            />
                        </div>
                        <p className="mt-1.5 text-sm text-content-muted">
                            {visible.length === 0 && productsLoading
                                ? 'Loading recently viewed pieces…'
                                : `${visible.length} recently viewed piece${visible.length === 1 ? '' : 's'}`}
                        </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                        <button
                            type="button"
                            onClick={() => scrollRail(-1)}
                            aria-label="Scroll recent views backward"
                            className="hidden h-9 w-9 items-center justify-center rounded-full border border-line bg-surface-raised text-content transition-colors hover:bg-surface-alt sm:flex"
                        >
                            <FiChevronLeft aria-hidden />
                        </button>
                        <button
                            type="button"
                            onClick={() => scrollRail(1)}
                            aria-label="Scroll recent views forward"
                            className="hidden h-9 w-9 items-center justify-center rounded-full border border-line bg-surface-raised text-content transition-colors hover:bg-surface-alt sm:flex"
                        >
                            <FiChevronRight aria-hidden />
                        </button>
                    <button
                        type="button"
                        onClick={handleClear}
                        className="flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-content-muted transition-colors hover:bg-surface-alt hover:text-content-strong"
                    >
                        <FaTrashAlt aria-hidden className="text-xs" />
                        Clear all
                    </button>
                    </div>
                </div>

                {productsLoading && visible.length === 0 ? (
                    <div className="flex gap-4 overflow-x-auto pb-3" aria-busy="true">
                        {entries.slice(0, 4).map(entry => (
                            <div
                                key={entry.id}
                                className="w-[15rem] shrink-0 overflow-hidden rounded-card border border-line bg-surface-raised shadow-card sm:w-[16rem]"
                            >
                                <div className="aspect-[4/3] animate-pulse bg-khadi-100 dark:bg-charcoal-900" />
                                <div className="space-y-2 p-3.5">
                                    <div className="h-4 w-3/4 animate-pulse rounded bg-khadi-200 dark:bg-charcoal-800" />
                                    <div className="h-3 w-1/2 animate-pulse rounded bg-khadi-100 dark:bg-charcoal-900" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : visible.length > 0 ? (
                    <div
                        ref={railRef}
                        role="region"
                        aria-label="Recently viewed products"
                        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 [scrollbar-gutter:stable]"
                    >
                        {visible.map((product, index) => (
                            <RecentViewCard
                                key={product.id}
                                product={product}
                                index={index}
                                onRemove={() => {
                                    if (!product.id) return;
                                    removeEntry(product.id);
                                    toast.success(`Removed “${product.title}” from recent views`);
                                }}
                            />
                        ))}
                    </div>
                ) : null}
            </div>
        </section>
    );
};

export default RecentViews;