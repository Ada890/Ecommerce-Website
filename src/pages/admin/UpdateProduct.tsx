import React, { useState, useEffect, useContext, useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FaArrowLeft, FaSave } from 'react-icons/fa';
import type { Product, Category, ProductOptionsPayload } from '@/types/type';
import { doc, getDoc, updateDoc, serverTimestamp, collection, getDocs } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { fireDB } from '@/firebase/FirebaseConfig';
import { mapDocumentToProduct } from '@services/productService';
import { TagInput } from '@components/admin/TagInput';
import { ImageListInput } from '@components/admin/ImageListInput';
import { CategorySelector } from '@components/admin/CategorySelector';
import { initialProduct, productOptions } from '@constants/index';
import { ProductStatusToggles } from '@components/admin/ProductStatusToggles';
import MyContext from '@context/myContext';
import OptionSelector from '@components/admin/OptionSelector';
import Layout from '@components/Layout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FieldLabel, Input, Textarea } from '@/components/ui/Input';
import { usePageMeta } from '@/hooks/usePageMeta';
import { deriveCategories, mergeCategories } from '@/utility/deriveCategories';

const UpdateProduct: React.FC = () => {
    usePageMeta('Update Product — Admin Console', 'Update catalog product details.', { noindex: true });
    const { products, loadProducts } = useContext(MyContext);
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [categories, setCategories] = useState<Category[]>([]);

    // Firestore categories are authoritative, but the catalogue always provides
    // a fallback so the picker never renders empty when rules/network fail.
    const derivedCategories = useMemo(() => deriveCategories(products), [products]);
    const allCategories = useMemo(
        () => mergeCategories(categories, derivedCategories),
        [categories, derivedCategories],
    );

    const [product, setProduct] = useState<Product>(initialProduct);
    const [saving, setSaving] = useState(false);
    const [optionsPayload, setOptionsPayload] = useState<ProductOptionsPayload>({
        category: initialProduct.category,
        availableSizes: [],
        availableTypes: [],
    });

    useEffect(() => {
        const fetchCats = async () => {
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
        void fetchCats();
    }, []);

    useEffect(() => {
        if (!id) return;
        const fetchProduct = async () => {
            try {
                const docRef = doc(fireDB, 'products', id);
                const snapshot = await getDoc(docRef);
                if (!snapshot.exists()) {
                    toast.error('Product not found');
                    void navigate('/dashboard');
                    return;
                }

                const data = mapDocumentToProduct(id, snapshot.data());
                setProduct(data);

                const existing = data.options ?? {
                    category: data.category,
                    availableSizes: [],
                    availableTypes: [],
                };

                setOptionsPayload({
                    category: data.category,
                    availableSizes: existing.availableSizes,
                    availableTypes: existing.availableTypes,
                });
            } catch {
                toast.error('Failed to fetch product');
                void navigate('/dashboard');
            }
        };
        void fetchProduct();
    }, [id, navigate]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setProduct(prev => ({
            ...prev,
            [name]: name === 'price' ? Number(value) : value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (
            !id ||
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
        const toastId = toast.loading('Updating product...');
        try {
            const docRef = doc(fireDB, 'products', id);
            await updateDoc(docRef, {
                ...product,
                options: optionsPayload,
                time: serverTimestamp(),
            });
            toast.success('Product updated successfully!', { id: toastId });
            await loadProducts();
            void navigate('/dashboard');
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Failed to update product.', {
                id: toastId,
            });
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
                            Update Product
                        </h1>
                        <p className="mt-1 font-mono text-xs text-content-muted">
                            Editing product #{id}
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
                                    <FieldLabel htmlFor="update-title">Title</FieldLabel>
                                    <Input
                                        id="update-title"
                                        name="title"
                                        value={product.title}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div>
                                    <FieldLabel htmlFor="update-description">Description</FieldLabel>
                                    <Textarea
                                        id="update-description"
                                        name="description"
                                        value={product.description}
                                        onChange={handleChange}
                                        rows={5}
                                        required
                                    />
                                </div>

                                <div className="border-t border-line pt-5">
                                    <CategorySelector
                                        categories={allCategories}
                                        selectedCategory={product.category}
                                        selectedSubCategory={product.subCategories?.[0] || ''}
                                        onCategoryChange={cat => {
                                            setProduct(prev => ({ ...prev, category: cat }));
                                            setOptionsPayload({
                                                category: cat,
                                                availableSizes: [],
                                                availableTypes: [],
                                            });
                                        }}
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
                                        <FieldLabel htmlFor="update-price">
                                            {product.category === 'Fabrics'
                                                ? 'Price (₹ / meter)'
                                                : 'Price (₹)'}
                                        </FieldLabel>
                                        <Input
                                            id="update-price"
                                            name="price"
                                            type="number"
                                            min={1}
                                            value={product.price}
                                            onChange={handleChange}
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
                                    <span>Save Changes</span>
                                </Button>
                                <p className="mt-2 text-center text-xs text-content-muted">
                                    Changes are visible on the storefront immediately.
                                </p>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </Layout>
    );
};

export default UpdateProduct;