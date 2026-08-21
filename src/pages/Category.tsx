import React, { useContext } from 'react';
import { useParams } from 'react-router-dom';
import { FaBoxOpen } from 'react-icons/fa';
import Layout from '@components/Layout';
import MyContext from '@context/myContext';
import { ProductCard } from '@components/ProductCard';
import { usePageMeta } from '@/hooks/usePageMeta';

const Category: React.FC = () => {
    usePageMeta('Collections — NavBharat Khadi', 'Explore khadi collections by category.');
    const { category, subCategory } = useParams<{ category: string; subCategory?: string }>();
    const { products, mode } = useContext(MyContext);

    // Normalize URL params to lowercase for case-insensitive matching
    const lcCategory = category?.toLowerCase() || '';
    const lcSub = subCategory?.toLowerCase();

    // Filter products by category and optional subCategory (both lowercased)
    const filtered = products.filter(prod => {
        const prodCat = prod.category.toLowerCase();
        if (lcSub) {
            const subArr = Array.isArray(prod.subCategories)
                ? prod.subCategories.map(s => s.toLowerCase())
                : [];
            return prodCat === lcCategory && subArr.includes(lcSub);
        }
        return prodCat === lcCategory;
    });

    // Combine and title-case heading
    const rawHeading = subCategory
        ? `${category} : ${subCategory}`
        : category || '';
    const titleHeading = rawHeading
        .split(':')
        .map(segment =>
            segment
                .trim()
                .split(' ')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                .join(' ')
        )
        .join(' / ');

    return (
        <Layout>
            <div className={`max-w-7xl mx-auto p-4 ${mode === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                <h1
                    className={`text-3xl font-bold mb-6 pb-2 inline-block border-b-2 ${
                        mode === 'dark' ? 'border-gray-200' : 'border-gray-900'
                    }`}
                >
                    {titleHeading}
                </h1>

                {filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <FaBoxOpen className="text-6xl mb-4 text-gray-400" />
                        <p className="text-lg">No products found in this category.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {filtered.map(product => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default Category;


