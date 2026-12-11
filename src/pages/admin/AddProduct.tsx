import React, { useState, useEffect, useContext, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaSave } from 'react-icons/fa';
import type { Product, Category, ProductOptionsPayload } from '@/types/type';
import { addDoc, collection, getDocs, serverTimestamp } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { fireDB } from '@/firebase/FirebaseConfig';
import { TagInput } from '@components/admin/TagInput';
import { ImageListInput } from '@components/admin/ImageListInput';
import { CategorySelector } from '@components/admin/CategorySelector';
import { ProductStatusToggles } from '@components/admin/ProductStatusToggles';
import { initialProduct, productOptions } from '@constants/index';
import MyContext from '@context/myContext';
import OptionSelector from '@components/admin/OptionSelector';
import Layout from '@components/Layout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FieldLabel, Input, Textarea } from '@/components/ui/Input';
import { usePageMeta } from '@/hooks/usePageMeta';
import { deriveCategories, mergeCategories } from '@/utility/deriveCategories';

const AddProduct: React.FC = () => {
    usePageMeta('Add Product — Admin Console', 'Create a new product in the NavBharat Khadi catalog.', { noindex: true });
    const { products, loadProducts } = useContext(MyContext);
    const navigate = useNavigate();
    const [categories, setCategories] = useState<Category[]>([]);
    const [saving, setSaving] = useState(false);

    // Firestore categories are authoritative, but the catalogue always provides
    // a fallback so the picker never renders empty when rules/network fail.
    const derivedCategories = useMemo(() => deriveCategories(products), [products]);
    const allCategories = useMemo(
        () => mergeCategories(categories, derivedCategories),
        [categories, derivedCategories],
    );

    const [product, setProduct] = useState<Product>(initialProduct);
    const [optionsPayload, setOptionsPayload] = useState<ProductOptionsPayload>({
        category: product.category,
        availableSizes: [],
        availableTypes: [],
    });

    useEffect(() => {
        const loadCategories = async () => {
            try {
                const snap = await getDocs(collection(fireDB, 'categories'));
                const cats: Category[] = snap.docs.map(d => {
                    const data = d.data() as { name?: unknown; subcategories?: unknown };
                    return {
                        name: typeof data.name === 'string' ? data.name : d.id,
                        subCategories: Array.isArray(data.subcategories)
                            ? data.subcategories.filter((s): s is string => typeof s === 'string')
                            : [],
                    };
                });
                setCategories(cats);
            } catch {
                // The catalogue-derived fallback below keeps the picker usable.
            }
        };
        void loadCategories();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setProduct(prev => ({
            ...prev,
            [name]: name === 'price' ? Number(value) : value,
        }));
    };

    const handleCategoryChange = (cat: string) => {
        setProduct(prev => ({ ...prev, category: cat }));
        setOptionsPayload({
            category: cat,
            availableSizes: [],
            availableTypes: [],
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (
            !product.title ||
            !product.description ||
            product.price <= 0 ||
            !product.category ||
            product.tags.length === 0 ||
            product.imageUrl.length === 0
        ) {
            toast.error('All fields are required');
            return;
        }

        setSaving(true);
        const toastId = toast.loading('Adding product...');
        try {
            await addDoc(collection(fireDB, 'products'), {
                ...product,
                options: optionsPayload,
                time: serverTimestamp(),
            });
            toast.success('Product added!', { id: toastId });
            await loadProducts();
            void navigate('/dashboard');
        } catch {
            toast.error('Failed to add product', { id: toastId });
        } finally {
            setSaving(false);
        }
    };

    return (
        <Layout>
            <div className="admin-surface mx-auto max-w-6xl px-4 py-8 sm:px-6">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="font-display text-2xl font-bold tracking-tight text-content-strong sm:text-3xl">
                            Add New Product
                        </h1>
                        <p className="mt-1 text-sm text-content-muted">
                            Publish a new handwoven item to the storefront catalog.
                        </p>
                    </div>
                    <Link to="/dashboard">
                        <Button variant="secondary" size="sm">
                            <FaArrowLeft aria-hidden />
                            <span>Back</span>
                        </Button>
                    </Link>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
                        {/* Main details column */}
                        <Card className="p-5 sm:p-6">
                            <h2 className="font-display text-base font-semibold text-content-strong">
                                Product details
                            </h2>
                            <p className="mt-0.5 text-sm text-content-muted">
                                Everything shown on the product page and listings.
                            </p>

                            <div className="mt-5 space-y-5">
                                <div>
                                    <FieldLabel htmlFor="prod-title">Title</FieldLabel>
                                    <Input
                                        id="prod-title"
                                        name="title"
                                        onChange={handleChange}
                                        value={product.title}
                                        placeholder="e.g. Pure Handwoven Khadi Kurta"
                                        required
                                    />
                                </div>

                                <div>
                                    <FieldLabel htmlFor="prod-description">Description</FieldLabel>
                                    <Textarea
                                        id="prod-description"
                                        name="description"
                                        onChange={handleChange}
                                        value={product.description}
                                        rows={5}
                                        placeholder="Describe the weave, fabric feel, and care instructions…"
                                        required
                                    />
                                </div>

                                <div className="border-t border-line pt-5">
                                    <CategorySelector
                                        categories={allCategories}
                                        selectedCategory={product.category}
                                        selectedSubCategory={product.subCategories?.[0] || ''}
                                        onCategoryChange={handleCategoryChange}
                                        onSubCategoryChange={sub =>
                                            setProduct(prev => ({ ...prev, subCategories: [sub] }))
                                        }
                                    />
                                </div>

                                {product.category && productOptions[product.category] && (
                                    <div className="border-t border-line pt-5">
                                        <OptionSelector
                                            category={product.category}
                                            optionSet={productOptions[product.category]}
                                            initialSelectedSizes={optionsPayload.availableSizes}
                                            initialSelectedTypes={optionsPayload.availableTypes}
                                            onChange={setOptionsPayload}
                                        />
                                    </div>
                                )}

                                <div className="border-t border-line pt-5">
                                    <TagInput
                                        tags={product.tags}
                                        onAdd={t =>
                                            setProduct(prev => ({ ...prev, tags: [...prev.tags, t] }))
                                        }
                                        onRemove={i =>
                                            setProduct(prev => ({
                                                ...prev,
                                                tags: prev.tags.filter((_, idx) => idx !== i),
                                            }))
                                        }
                                    />
                                </div>
                            </div>
                        </Card>

                        {/* Publish sidebar */}
                        <div className="space-y-6 lg:sticky lg:top-20">
                            <Card className="p-5">
                                <h2 className="font-display text-base font-semibold text-content-strong">
                                    Pricing &amp; availability
                                </h2>

                                <div className="mt-4 space-y-5">
                                    <div>
                                        <FieldLabel htmlFor="prod-price">
                                            {product.category === 'Fabrics'
                                                ? 'Price (₹ / meter)'
                                                : 'Price (₹)'}
                                        </FieldLabel>
                                        <Input
                                            id="prod-price"
                                            name="price"
                                            type="number"
                                            min={1}
                                            onChange={handleChange}
                                            value={product.price}
                                            className="font-mono"
                                            required
                                        />
                                    </div>

                                    <div className="border-t border-line pt-4">
                                        <ProductStatusToggles
                                            outOfStock={product.outOfStock}
                                            comingSoon={product.comingSoon}
                                            onToggle={(field, value) =>
                                                setProduct(prev => ({
                                                    ...prev,
                                                    [field]: value,
                                                }))
                                            }
                                        />
                                    </div>
                                </div>
                            </Card>

                            <Card className="p-5">
                                <h2 className="font-display text-base font-semibold text-content-strong">
                                    Media
                                </h2>
                                <div className="mt-4">
                                    <ImageListInput
                                        images={product.imageUrl}
                                        onAdd={u =>
                                            setProduct(prev => ({
                                                ...prev,
                                                imageUrl: [...prev.imageUrl, u],
                                            }))
                                        }
                                        onRemove={idx =>
                                            setProduct(prev => ({
                                                ...prev,
                                                imageUrl: prev.imageUrl.filter((_, i) => i !== idx),
                                            }))
                                        }
                                        folder={`${product.category}/${product.subCategories?.[0] ?? ''}`}
                                    />
                                </div>
                            </Card>

                            <div>
                                <Button
                                    type="submit"
                                    size="lg"
                                    loading={saving}
                                    className="w-full"
                                >
                                    <FaSave aria-hidden />
                                    <span>Save Product</span>
                                </Button>
                                <p className="mt-2 text-center text-xs text-content-muted">
                                    The product goes live as soon as it is saved.
                                </p>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </Layout>
    );
};

export default AddProduct;