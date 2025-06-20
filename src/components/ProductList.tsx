import React, { useContext } from 'react';
import MyContext from '@context/myContext';
import { ProductCard } from './ProductCard';
import { sections } from '../constants/constants.ts';
import Loader from './Loader';

export const ProductList: React.FC = () => {
    const { mode, products } = useContext(MyContext);

    if (!products || products.length === 0) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader />
            </div>
        );
    }

    return (
        <div className="space-y-1">
            {sections.map(sec => {
                const filtered = products.filter(p => p.tags.includes(sec.tag));
                if (!filtered.length) return null;

                return (
                    <section
                        key={sec.tag}
                        className={`${mode === 'dark' ? 'bg-gray-900' : 'bg-gray-100'} py-4 px-4 sm:px-6 lg:px-8`}
                    >
                        <div className="max-w-7xl mx-auto">
                            <h2
                                className={
                                    mode === 'dark'
                                        ? 'inline-block text-2xl font-bold pb-1 mb-4 border-b-4 border-blue-400 text-white'
                                        : 'inline-block text-2xl font-bold pb-1 mb-4 border-b-4 border-blue-900 text-blue-900'
                                }
                            >
                                {sec.title}
                            </h2>

                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                {filtered.map(prod => (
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
