import React, { useContext, useState, useMemo } from 'react';
import Layout from '@components/Layout';
import MyContext from '@context/myContext';
import { ProductCard } from '@components/ProductCard';
import {FaBoxOpen} from "react-icons/fa";

const AllProducts: React.FC = () => {
    const { products, mode } = useContext(MyContext);

    const categories = useMemo(
        () => Array.from(new Set(products.map(p => p.category))),
        [products]
    );

    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [priceLimit, setPriceLimit] = useState<number>(2000);
    const [fabricFilters, setFabricFilters] = useState<string[]>([]);
    const [colorFilters, setColorFilters] = useState<string[]>([]);

    const [catOpen, setCatOpen] = useState(true);
    const [priceOpen, setPriceOpen] = useState(true);
    const [fabricOpen, setFabricOpen] = useState(false);
    const [colorOpen, setColorOpen] = useState(false);

    const fabrics = ['silk', 'lenin', 'khadi', 'cotton'];
    const colors = ['Red', 'Blue', 'Green', 'Black', 'Yellow', 'White'];

    const filtered = useMemo(() => {
        return products.filter(p => {
            if (selectedCategories.length > 0 && !selectedCategories.includes(p.category)) return false;
            if (p.price > priceLimit) return false;
            if (fabricFilters.length > 0 && !(p.subCategories || []).some(sub => fabricFilters.includes(sub))) return false;
            // if (colorFilters.length > 0 && !colorFilters.includes(p.color || '')) return false;
            return true;
        });
    }, [products, selectedCategories, priceLimit, fabricFilters, colorFilters]);

    return (
        <Layout>
            <div className="flex flex-col md:flex-row">
                <aside className={`relative md:sticky md:top-16 md:bottom-16 md:w-64 p-4 overflow-auto z-20 border-b md:border-b-0 md:border-r max-h-[calc(100vh-8rem)] ${mode === 'dark' ? 'bg-gray-900 text-white border-gray-700' : 'bg-white text-gray-900 border-gray-200'}`}>
                    {/* Category Section */}
                    <div className="mb-6">
                        <h3 className="flex justify-between items-center text-lg font-semibold cursor-pointer" onClick={() => setCatOpen(o => !o)}>
                            Category <span>{catOpen ? '–' : '+'}</span>
                        </h3>
                        {catOpen && (
                            <div className="mt-2 space-y-1">
                                {categories.map(cat => (
                                    <label key={cat} className="flex items-center space-x-2 text-sm">
                                        <input type="checkbox" checked={selectedCategories.includes(cat)} onChange={() => setSelectedCategories(prev => prev.includes(cat) ? prev.filter(x => x !== cat) : [...prev, cat])} />
                                        <span>{cat}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Price Section */}
                    <div className="mb-6">
                        <h3 className="flex justify-between items-center text-lg font-semibold cursor-pointer" onClick={() => setPriceOpen(o => !o)}>
                            Price <span>{priceOpen ? '–' : '+'}</span>
                        </h3>
                        {priceOpen && (
                            <div className="mt-2">
                                <p className="text-sm mb-1">Up to ₹{priceLimit}</p>
                                <input type="range" min={0} max={5000} value={priceLimit} onChange={e => setPriceLimit(+e.target.value)} className="w-full" />
                            </div>
                        )}
                    </div>

                    {/* Fabric Subcategories Section */}
                    <div className="mb-6">
                        <h3 className="flex justify-between items-center text-lg font-semibold cursor-pointer" onClick={() => setFabricOpen(o => !o)}>
                            Fabrics <span>{fabricOpen ? '–' : '+'}</span>
                        </h3>
                        {fabricOpen && (
                            <div className="mt-2 space-y-1">
                                {fabrics.map(fab => (
                                    <label key={fab} className="flex items-center space-x-2 text-sm">
                                        <input type="checkbox" checked={fabricFilters.includes(fab)} onChange={() => setFabricFilters(prev => prev.includes(fab) ? prev.filter(x => x !== fab) : [...prev, fab])} />
                                        <span className="capitalize">{fab}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Color Section */}
                    <div>
                        <h3 className="flex justify-between items-center text-lg font-semibold cursor-pointer" onClick={() => setColorOpen(o => !o)}>
                            Color <span>{colorOpen ? '–' : '+'}</span>
                        </h3>
                        {colorOpen && (
                            <div className="mt-2 space-y-1">
                                {colors.map(col => (
                                    <label key={col} className="flex items-center space-x-2 text-sm">
                                        <input type="checkbox" checked={colorFilters.includes(col)} onChange={() => setColorFilters(prev => prev.includes(col) ? prev.filter(x => x !== col) : [...prev, col])} />
                                        <span>{col}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>
                </aside>

                <main className={`flex-1 p-4 ${mode === 'dark' ? 'bg-gray-900' : 'bg-gray-100'} md:mt-16 md:mb-16`}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filtered.map(product => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                        {filtered.length === 0 && (
                            <div
                                className="col-span-full flex flex-col items-center justify-center py-8 text-gray-500 dark:text-gray-400">
                                <FaBoxOpen className="text-6xl mb-4"/>
                                <p>No products match your filters.</p>
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </Layout>
    );
};

export default AllProducts;