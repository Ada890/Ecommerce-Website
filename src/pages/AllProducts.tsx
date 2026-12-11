import React, { useContext, useState, useMemo } from 'react';
import Layout from '@components/Layout';
import MyContext from '@context/myContext';
import { ProductCard } from '@components/ProductCard';
import { FaBoxOpen } from 'react-icons/fa';
import { FiChevronDown, FiFilter, FiSearch, FiX } from 'react-icons/fi';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { Collapsible } from '@/components/ui/Collapsible';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { EmptyState, ProductGridSkeleton } from '@/components/ui/PageState';
import { Pagination } from '@/components/ui/Pagination';
import { usePagination } from '@/hooks/usePagination';
import { withViewTransition } from '@/utility/viewTransition';
import { formatINR } from '@/utility/format';
import { breadcrumbJsonLd, itemListJsonLd } from '@/utility/seo';
import { cn } from '@/utility/cn';

const FABRICS = ['silk', 'lenin', 'khadi', 'cotton'];
const PRICE_STEP = 100;

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'title' | 'newest';

const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
    { value: 'featured', label: 'Featured' },
    { value: 'price-asc', label: 'Price: Low to High' },
    { value: 'price-desc', label: 'Price: High to Low' },
    { value: 'title', label: 'Name: A to Z' },
    { value: 'newest', label: 'Newest first' },
];

function toggleValue(list: string[], value: string): string[] {
    return list.includes(value) ? list.filter(item => item !== value) : [...list, value];
}

const FilterBubble: React.FC<{
    label: string;
    active: boolean;
    onClick: () => void;
}> = ({ label, active, onClick }) => (
    <button
        type="button"
        aria-pressed={active}
        onClick={onClick}
        className={cn(
            'rounded-full border px-3 py-1 text-xs font-medium capitalize transition-[color,background-color,border-color,box-shadow,transform] duration-200 active:scale-95 motion-reduce:transition-none',
            active
                ? 'border-indigo-dye-700 bg-indigo-dye-700 text-white shadow-sm dark:border-indigo-dye-500 dark:bg-indigo-dye-500 dark:text-charcoal-950'
                : 'border-line bg-surface-raised text-content-strong hover:border-indigo-dye-300 hover:bg-surface-alt',
        )}
    >
        {label}
    </button>
);

const FilterSection: React.FC<{
    id: string;
    title: string;
    open: boolean;
    onToggle: () => void;
    children: React.ReactNode;
}> = ({ id, title, open, onToggle, children }) => (
    <div className="mb-6">
        <button
            type="button"
            aria-expanded={open}
            aria-controls={id}
            className="flex w-full cursor-pointer items-center justify-between gap-2 text-sm font-semibold uppercase tracking-wider text-content-muted transition-colors hover:text-content-strong"
            onClick={onToggle}
        >
            {title}
            <FiChevronDown
                aria-hidden
                size={16}
                className={cn(
                    'shrink-0 transition-transform duration-300 ease-out motion-reduce:transition-none',
                    open && 'rotate-180',
                )}
            />
        </button>
        <Collapsible open={open} id={id}>
            {children}
        </Collapsible>
    </div>
);

const AllProducts: React.FC = () => {
    const { products, productsLoading } = useContext(MyContext);

    usePageMeta(
        'All Products — NavBharat Khadi',
        'Browse the full collection of authentic handwoven khadi clothing and fabrics.',
        {
            canonicalPath: '/allproducts',
            jsonLd: [
                breadcrumbJsonLd([
                    { name: 'Home', path: '/' },
                    { name: 'All Products', path: '/allproducts' },
                ]),
                itemListJsonLd('NavBharat Khadi catalogue', products),
            ],
        },
    );

    const categories = useMemo(
        () => Array.from(new Set(products.map(p => p.category))).filter(Boolean),
        [products],
    );

    const priceCeiling = useMemo(() => {
        const highest = products.reduce((max, p) => (p.price > max ? p.price : max), 0);
        return Math.max(1000, Math.ceil(highest / PRICE_STEP) * PRICE_STEP);
    }, [products]);

    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [priceLimit, setPriceLimit] = useState<number | null>(null);
    const [fabricFilters, setFabricFilters] = useState<string[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortKey, setSortKey] = useState<SortKey>('featured');
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

    const [catOpen, setCatOpen] = useState(true);
    const [priceOpen, setPriceOpen] = useState(true);
    const [fabricOpen, setFabricOpen] = useState(false);

    const effectivePriceLimit = priceLimit ?? priceCeiling;
    const debouncedPriceLimit = useDebouncedValue(effectivePriceLimit, 200, { animate: true });
    const debouncedSearch = useDebouncedValue(searchQuery.trim().toLowerCase(), 300);

    const filtered = useMemo(() => {
        const matches = products.filter(p => {
            if (selectedCategories.length > 0 && !selectedCategories.includes(p.category)) {
                return false;
            }
            if (p.price > debouncedPriceLimit) return false;
            if (
                fabricFilters.length > 0 &&
                !(p.subCategories || []).some(sub => fabricFilters.includes(sub))
            ) {
                return false;
            }
            if (debouncedSearch) {
                const haystack = [
                    p.title,
                    p.description,
                    p.category,
                    ...(p.subCategories ?? []),
                    ...(p.tags ?? []),
                ]
                    .join(' ')
                    .toLowerCase();
                if (!haystack.includes(debouncedSearch)) return false;
            }
            return true;
        });

        const sorted = [...matches];
        switch (sortKey) {
            case 'price-asc':
                sorted.sort((a, b) => a.price - b.price);
                break;
            case 'price-desc':
                sorted.sort((a, b) => b.price - a.price);
                break;
            case 'title':
                sorted.sort((a, b) => a.title.localeCompare(b.title));
                break;
            case 'newest':
                sorted.sort(
                    (a, b) => (Date.parse(b.date ?? '') || 0) - (Date.parse(a.date ?? '') || 0),
                );
                break;
            default:
                break;
        }
        return sorted;
    }, [products, selectedCategories, debouncedPriceLimit, fabricFilters, debouncedSearch, sortKey]);

    const pagination = usePagination(filtered);
    const { setPage } = pagination;

    const hasActiveFilters =
        selectedCategories.length > 0 ||
        fabricFilters.length > 0 ||
        priceLimit !== null ||
        searchQuery.trim() !== '';

    const activeFilterCount =
        selectedCategories.length +
        fabricFilters.length +
        (priceLimit !== null ? 1 : 0) +
        (searchQuery.trim() ? 1 : 0);

    const resetFilters = (closeMobile = false) => {
        withViewTransition(() => {
            setSelectedCategories([]);
            setFabricFilters([]);
            setPriceLimit(null);
            setSearchQuery('');
            setPage(1);
        });
        if (closeMobile) setMobileFiltersOpen(false);
    };

    const activeChips: Array<{ key: string; label: string; onRemove: () => void }> = [
        ...(searchQuery.trim()
            ? [
                  {
                      key: 'search',
                      label: `Search: “${searchQuery.trim()}”`,
                      onRemove: () => {
                          setSearchQuery('');
                          setPage(1);
                      },
                  },
              ]
            : []),
        ...selectedCategories.map(cat => ({
            key: `cat-${cat}`,
            label: cat,
            onRemove: () => {
                setSelectedCategories(prev => toggleValue(prev, cat));
                setPage(1);
            },
        })),
        ...fabricFilters.map(fab => ({
            key: `fab-${fab}`,
            label: fab,
            onRemove: () => {
                setFabricFilters(prev => toggleValue(prev, fab));
                setPage(1);
            },
        })),
        ...(priceLimit !== null
            ? [
                  {
                      key: 'price',
                      label: `Under ${formatINR(priceLimit)}`,
                      onRemove: () => {
                          setPriceLimit(null);
                          setPage(1);
                      },
                  },
              ]
            : []),
    ];

    const renderFilters = (idPrefix: string) => (
        <>
            <FilterSection
                id={`${idPrefix}-category`}
                title="Category"
                open={catOpen}
                onToggle={() => setCatOpen(o => !o)}
            >
                <div className="flex flex-wrap gap-2">
                    {categories.map(cat => (
                        <FilterBubble
                            key={cat}
                            label={cat}
                            active={selectedCategories.includes(cat)}
                            onClick={() =>
                                withViewTransition(() => {
                                    setSelectedCategories(prev => toggleValue(prev, cat));
                                    setPage(1);
                                })
                            }
                        />
                    ))}
                </div>
            </FilterSection>

            <FilterSection
                id={`${idPrefix}-price`}
                title="Price"
                open={priceOpen}
                onToggle={() => setPriceOpen(o => !o)}
            >
                <p className="mb-2 text-sm text-content">
                    Up to{' '}
                    <output
                        htmlFor={`${idPrefix}-price-limit`}
                        className="font-semibold text-content-strong tabular-nums"
                    >
                        {formatINR(effectivePriceLimit)}
                    </output>
                </p>
                <input
                    id={`${idPrefix}-price-limit`}
                    type="range"
                    min={0}
                    max={priceCeiling}
                    step={PRICE_STEP}
                    value={effectivePriceLimit}
                    onChange={e => {
                        setPriceLimit(Number(e.target.value));
                        setPage(1);
                    }}
                    aria-label="Maximum price"
                    className="w-full accent-[var(--accent)]"
                />
                <div className="mt-1 flex justify-between text-xs text-content-muted">
                    <span>₹0</span>
                    <span>{formatINR(priceCeiling)}</span>
                </div>
            </FilterSection>

            <FilterSection
                id={`${idPrefix}-fabric`}
                title="Fabrics"
                open={fabricOpen}
                onToggle={() => setFabricOpen(o => !o)}
            >
                <div className="flex flex-wrap gap-2">
                    {FABRICS.map(fab => (
                        <FilterBubble
                            key={fab}
                            label={fab}
                            active={fabricFilters.includes(fab)}
                            onClick={() =>
                                withViewTransition(() => {
                                    setFabricFilters(prev => toggleValue(prev, fab));
                                    setPage(1);
                                })
                            }
                        />
                    ))}
                </div>
            </FilterSection>
        </>
    );

    return (
        <Layout>
            <div className="mx-auto flex w-full max-w-7xl flex-col sm:px-6 md:flex-row lg:px-8">
                {/* Desktop sidebar filters (mobile uses the dialog below). */}
                <aside className="relative z-20 hidden bg-surface-raised p-4 md:sticky md:top-16 md:block md:h-[calc(100dvh-4rem)] md:w-64 md:shrink-0 md:overflow-y-auto md:overscroll-contain md:border-r md:pb-8 md:[scrollbar-gutter:stable]">
                    <div className="mb-5 flex items-center justify-between gap-2">
                        <h2 className="font-display text-lg font-semibold text-content-strong">Filters</h2>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={() => resetFilters()}
                                className="rounded-full px-2.5 py-1 text-xs font-semibold text-accent transition-colors hover:bg-surface-alt"
                            >
                                Clear all
                            </button>
                        )}
                    </div>
                    {renderFilters('filter')}
                </aside>

                <section
                    aria-label="Product catalogue"
                    style={{ viewTransitionName: 'products-region' }}
                    className="min-w-0 flex-1 bg-surface p-4 md:mb-16"
                >
                    <header className="mb-5">
                        <h1 className="font-display text-2xl font-semibold tracking-tight text-content-strong sm:text-3xl">
                            All Products
                        </h1>
                        <p className="mt-1 text-sm text-content-muted">
                            {productsLoading ? (
                                'Loading handwoven pieces…'
                            ) : (
                                <>
                                    Showing{' '}
                                    <span className="font-semibold text-content-strong tabular-nums">
                                        {filtered.length === 0
                                            ? 0
                                            : `${pagination.rangeStart}–${pagination.rangeEnd}`}
                                    </span>{' '}
                                    of {filtered.length} handwoven pieces
                                    {filtered.length !== products.length &&
                                        ` (from ${products.length} in the catalogue)`}
                                </>
                            )}
                        </p>
                        <p role="status" aria-live="polite" className="sr-only">
                            {productsLoading
                                ? 'Loading products'
                                : `${filtered.length} ${filtered.length === 1 ? 'result' : 'results'}`}
                        </p>
                    </header>

                    {/* Search / sort / mobile filters toolbar */}
                    <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
                        <div className="relative flex-1">
                            <FiSearch
                                aria-hidden
                                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-content-muted"
                            />
                            <Input
                                type="search"
                                value={searchQuery}
                                onChange={e => {
                                    setSearchQuery(e.target.value);
                                    setPage(1);
                                }}
                                placeholder="Search kurtas, fabrics, tags…"
                                aria-label="Search products"
                                className="pl-10 pr-10"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery('');
                                        setPage(1);
                                    }}
                                    aria-label="Clear search"
                                    className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-content-muted transition-colors hover:bg-surface-alt hover:text-content-strong"
                                >
                                    <FiX aria-hidden />
                                </button>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setMobileFiltersOpen(true)}
                                aria-haspopup="dialog"
                                className="flex h-11 items-center gap-2 rounded-xl border border-line bg-surface-raised px-4 text-sm font-semibold text-content-strong shadow-sm transition-colors hover:bg-surface-alt md:hidden"
                            >
                                <FiFilter aria-hidden />
                                Filters
                                {activeFilterCount > 0 && (
                                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-sindoor-600 px-1 text-[11px] font-bold text-white">
                                        {activeFilterCount}
                                    </span>
                                )}
                            </button>

                            <label htmlFor="product-sort" className="text-sm text-content-muted">
                                Sort
                            </label>
                            <select
                                id="product-sort"
                                value={sortKey}
                                onChange={e => {
                                    setSortKey(e.target.value as SortKey);
                                    setPage(1);
                                }}
                                className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface-raised px-3 text-sm font-medium text-content-strong shadow-sm focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent sm:flex-none"
                            >
                                {SORT_OPTIONS.map(option => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {activeChips.length > 0 && (
                        <div className="mb-4 flex flex-wrap items-center gap-2">
                            {activeChips.map(chip => (
                                <button
                                    key={chip.key}
                                    type="button"
                                    onClick={chip.onRemove}
                                    aria-label={`Remove filter ${chip.label}`}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-indigo-dye-50 py-1 pl-3 pr-2 text-xs font-semibold text-indigo-dye-800 transition-colors hover:bg-indigo-dye-100 dark:bg-indigo-dye-950/60 dark:text-indigo-dye-200 dark:hover:bg-indigo-dye-900/60"
                                >
                                    {chip.label}
                                    <FiX aria-hidden />
                                </button>
                            ))}
                            <button
                                type="button"
                                onClick={() => resetFilters()}
                                className="text-xs font-semibold text-accent hover:underline"
                            >
                                Clear all
                            </button>
                        </div>
                    )}

                    {productsLoading ? (
                        <ProductGridSkeleton count={8} />
                    ) : filtered.length === 0 ? (
                        <EmptyState
                            icon={<FaBoxOpen aria-hidden className="mb-4 text-6xl text-content-muted" />}
                            title="No products match your filters"
                            message="Try a different search term, or clear the filters to browse the full catalogue."
                            action={
                                hasActiveFilters ? (
                                    <Button variant="secondary" onClick={() => resetFilters()}>
                                        Clear filters
                                    </Button>
                                ) : undefined
                            }
                        />
                    ) : (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {pagination.pageItems.map(product => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}

                    <Pagination
                        {...pagination}
                        itemLabel="products"
                        className="mt-6 rounded-xl border border-line bg-surface-raised"
                        setPage={next => {
                            withViewTransition(() => pagination.setPage(next));
                            const reduceMotion = window.matchMedia(
                                '(prefers-reduced-motion: reduce)',
                            ).matches;
                            window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
                        }}
                    />
                </section>

                {/* Mobile filters dialog */}
                <Modal
                    open={mobileFiltersOpen}
                    onClose={() => setMobileFiltersOpen(false)}
                    title="Filters"
                    subtitle={`${filtered.length} ${filtered.length === 1 ? 'result' : 'results'}`}
                    footer={
                        <>
                            <Button variant="secondary" onClick={() => resetFilters(true)}>
                                Clear all
                            </Button>
                            <Button onClick={() => setMobileFiltersOpen(false)}>
                                Show {filtered.length} {filtered.length === 1 ? 'result' : 'results'}
                            </Button>
                        </>
                    }
                >
                    <div className="px-6 py-5">
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={() => resetFilters()}
                                className="mb-4 rounded-full px-2.5 py-1 text-xs font-semibold text-accent transition-colors hover:bg-surface-alt"
                            >
                                Clear all filters
                            </button>
                        )}
                        {renderFilters('mobile-filter')}
                    </div>
                </Modal>
            </div>
        </Layout>
    );
};

export default AllProducts;