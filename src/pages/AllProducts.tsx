// src/pages/AllProducts.tsx
import React, { useContext, useState, useMemo } from 'react';
import Layout from '@components/Layout';
import MyContext from '@context/myContext';
import { ProductCard } from '@components/ProductCard';

const AllProducts: React.FC = () => {
    const { products, mode } = useContext(MyContext);

    // derive unique categories
    const categories = useMemo(
        () => Array.from(new Set(products.map(p => p.category))),
        [products]
    );

    // filter state
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [priceLimit, setPriceLimit] = useState<number>(2000);
    const [colorOpen, setColorOpen] = useState<boolean>(false);

    // apply filters
    const filtered = useMemo(() => {
        return products.filter(p => {
            if (
                selectedCategories.length > 0 &&
                !selectedCategories.includes(p.category)
            ) return false;
            return p.price <= priceLimit;

        });
    }, [products, selectedCategories, priceLimit]);

    return (
        <Layout>
            <div className="flex flex-col md:flex-row">
                {/* Sidebar / Filters */}
                <aside
                    className={`relative
            md:fixed md:top-16 md:left-0 md:w-64 md:h-[calc(100vh-8rem)]
            p-4 overflow-auto z-20
            border-b md:border-b-0 md:border-r
            ${mode === 'dark'
                        ? 'bg-gray-900 text-white border-gray-700'
                        : 'bg-white text-gray-900 border-gray-200'}
          `}
                >
                    {/* Category Section */}
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold">Category</h3>
                        <div className="mt-2 space-y-1">
                            {categories.map(cat => (
                                <label
                                    key={cat}
                                    className="flex items-center space-x-2 text-sm"
                                >
                                    <input
                                        type="checkbox"
                                        checked={selectedCategories.includes(cat)}
                                        onChange={() =>
                                            setSelectedCategories(prev =>
                                                prev.includes(cat)
                                                    ? prev.filter(x => x !== cat)
                                                    : [...prev, cat]
                                            )
                                        }
                                    />
                                    <span>{cat}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Price Slider */}
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold mb-2">
                            Price (up to ₹{priceLimit})
                        </h3>
                        <input
                            type="range"
                            min={0}
                            max={5000}
                            value={priceLimit}
                            onChange={e => setPriceLimit(+e.target.value)}
                            className="w-full"
                        />
                    </div>

                    {/* Dummy Color Section */}
                    <div>
                        <h3
                            className="flex justify-between items-center text-lg font-semibold cursor-pointer"
                            onClick={() => setColorOpen(o => !o)}
                        >
                            Color <span>{colorOpen ? '–' : '+'}</span>
                        </h3>
                        {colorOpen && (
                            <div className="mt-2 space-y-1">
                                {['Red', 'Blue', 'Green', 'Black', 'Yellow', 'White'].map(
                                    col => (
                                        <label key={col} className="flex items-center space-x-2 text-sm">
                                            <input type="checkbox" />
                                            <span>{col}</span>
                                        </label>
                                    )
                                )}
                            </div>
                        )}
                    </div>
                </aside>

                {/* Main content */}
                <main
                    className={`flex-1 p-4
            ${mode === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}
            md:ml-64 md:mt-16 md:mb-16
          `}
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filtered.map(product => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                        {filtered.length === 0 && (
                            <p className="col-span-full text-center text-gray-500 dark:text-gray-400">
                                No products match your filters.
                            </p>
                        )}
                    </div>
                </main>
            </div>
        </Layout>
    );
};

export default AllProducts;
