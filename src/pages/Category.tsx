import React, { useContext } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FaBoxOpen } from 'react-icons/fa';
import Layout from '@components/Layout';
import MyContext from '@context/myContext';
import { ProductCard } from '@components/ProductCard';
import { Button } from '@/components/ui/Button';
import { EmptyState, ProductGridSkeleton } from '@/components/ui/PageState';
import { usePageMeta } from '@/hooks/usePageMeta';
import { breadcrumbJsonLd, itemListJsonLd } from '@/utility/seo';

const Category: React.FC = () => {
    const { category, subCategory } = useParams<{ category: string; subCategory?: string }>();
    const { products, productsLoading } = useContext(MyContext);

    const lcCategory = category?.toLowerCase() || '';
    const lcSub = subCategory?.toLowerCase();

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

    const collectionPath = `/category/${category ?? ''}${subCategory ? `/${subCategory}` : ''}`;

    usePageMeta(
        `${titleHeading || 'Collections'} — NavBharat Khadi`,
        `Shop ${titleHeading || 'khadi'} from NavBharat Khadi Bhandar — handwoven in Mudhol, Karnataka.`,
        {
            canonicalPath: collectionPath,
            jsonLd: [
                breadcrumbJsonLd([
                    { name: 'Home', path: '/' },
                    { name: 'All Products', path: '/allproducts' },
                    { name: titleHeading || 'Collections', path: collectionPath },
                ]),
                itemListJsonLd(titleHeading || 'Collections', filtered),
            ],
        },
    );

    return (
        <Layout>
            <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
                <h1 className="mb-6 inline-block border-b-2 border-sindoor-600 pb-2 font-display text-3xl font-bold tracking-tight text-content-strong">
                    {titleHeading}
                </h1>

                {productsLoading ? (
                    <ProductGridSkeleton count={8} />
                ) : filtered.length === 0 ? (
                    <EmptyState
                        icon={<FaBoxOpen aria-hidden className="mb-4 text-6xl text-content-muted" />}
                        title="No products found in this category"
                        message="New pieces are added as our weavers finish them. Browse the full catalogue meanwhile."
                        action={
                            <Link to="/allproducts">
                                <Button variant="secondary">Browse all products</Button>
                            </Link>
                        }
                    />
                ) : (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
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