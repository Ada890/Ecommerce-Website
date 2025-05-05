import React, { useContext } from 'react';
import MyContext from '@context/myContext';
import { ProductCard } from './ProductCard';
import { sections } from '../constants';

export const ProductList: React.FC = () => {
    const { mode, products } = useContext(MyContext);

    return (
        <div className="space-y-16">
            {sections.map(sec => {
                const filtered = products.filter(p => p.tags.includes(sec.tag));
                if (filtered.length === 0) return null;
                return (
                    <section
                        key={sec.tag}
                        className={`${mode === 'dark' ? 'bg-gray-900' : 'bg-gray-100'} py-8 px-4 sm:px-6 lg:px-8`}
                    >
                        <div className="max-w-7xl mx-auto">
                            <h2
                                className={`
    inline-block text-2xl font-bold pb-1 mb-4
    border-b-4 
    ${mode === 'dark'
                                    ? 'border-gray-600 text-white'
                                    : 'border-gray-300 text-blue-900'}
  `}
                            >
                                {sec.title}
                            </h2>

                            <div className={`w-16 h-1 mt-2 ${mode === 'dark' ? 'bg-blue-400' : 'bg-blue-900'}`}/>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                {filtered.map(prod => <ProductCard key={prod.id} product={prod}/>)}
                            </div>
                        </div>
                    </section>
                );
            })}
        </div>
    );
};

export default ProductList;