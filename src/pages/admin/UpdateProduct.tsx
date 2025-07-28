import React, {useState, useEffect, useContext} from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FaSave } from 'react-icons/fa';
import {Product, Category, ProductOptionsPayload, OptionSet} from '@/types/type.ts';
import { doc, getDoc, updateDoc, serverTimestamp, collection, getDocs } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { fireDB } from '@/firebase/FirebaseConfig.tsx';
import logo from '@assets/logo.png';
import { TagInput } from '@components/admin/TagInput';
import { ImageListInput } from '@components/admin/ImageListInput';
import { CategorySelector } from '@components/admin/CategorySelector';
import {initialProduct, productOptions} from "../../constants";
import {ProductStatusToggles} from "@components/admin/ProductStatusToggles.tsx";
import MyContext from "@context/myContext.ts";
import OptionSelector from "@components/admin/OptionSelector.tsx";

const UpdateProduct: React.FC = () => {
    const { loadProducts } = useContext(MyContext);
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [categories, setCategories] = useState<Category[]>([]);
    const [product, setProduct] = useState<Product>(initialProduct);
    const [optionsPayload, setOptionsPayload] = useState<ProductOptionsPayload>({
        category: initialProduct.category,
        availableSizes: [],
        availableTypes: [],
    });

    // Load categories once
    useEffect(() => {
        const fetchCats = async () => {
            try {
                const snap = await getDocs(collection(fireDB, 'categories'));
                const cats: Category[] = snap.docs.map(d => ({
                    name: d.data().name,
                    subCategories: Array.isArray(d.data().subcategories)
                        ? d.data().subcategories
                        : []
                }));
                setCategories(cats);
            } catch (err) {
                console.error(err);
                toast.error('Failed to load categories');
            }
        };
        fetchCats();
    }, []);

    useEffect(() => {
        if (!id) return;
        const fetchProduct = async () => {
            try {
                const docRef  = doc(fireDB, 'products', id);
                const snapshot = await getDoc(docRef);
                if (!snapshot.exists()) {
                    toast.error('Product not found');
                    return navigate('/dashboard');
                }

                const data = snapshot.data() as Product;
                setProduct(data);

                const existing = (data.options as ProductOptionsPayload | undefined) ?? {
                    category:      data.category,
                    availableSizes: [],
                    availableTypes: [],
                };

                setOptionsPayload({
                    category:       data.category,
                    availableSizes: existing.availableSizes,
                    availableTypes: existing.availableTypes,
                });

            } catch (err) {
                console.error(err);
                toast.error('Failed to fetch product');
                navigate('/dashboard');
            }
        };
        fetchProduct();
    }, [id, navigate]);



    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setProduct(prev => ({
            ...prev,
            [name]: name === 'price' ? Number(value) : value
        }));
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
            return toast.error('All fields are required');
        }

        const toastId = toast.loading('Updating product...');
        try {
            const docRef = doc(fireDB, 'products', id!);
            await updateDoc(docRef, {
                ...product,
                options: optionsPayload,
                time: serverTimestamp() });
            toast.success('Product updated successfully!', { id: toastId });
            await loadProducts();
            navigate('/dashboard');
        } catch(err) {
            console.error('❌ updateDoc error:', err);
            toast.error((err as Error).message || 'Failed to update product.', { id: toastId });
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center py-12 px-4 bg-[url('/src/assets/bg_2.jpg')] bg-cover bg-center">
            <div className="w-full max-w-lg p-8 rounded-lg shadow-lg backdrop-blur-md bg-blue-950/85 text-white">
                <div className="flex justify-center mb-6">
                    <img src={logo} alt="Logo" className="h-12 w-auto" />
                </div>
                <h1 className="text-3xl font-bold text-center mb-6">Update Product</h1>
                <form onSubmit={handleSubmit} className="space-y-6">

                    {/* Title */}
                    <div>
                        <label className="block mb-2 text-white">Title</label>
                        <input
                            name="title"
                            value={product.title}
                            onChange={handleChange}
                            className="w-full px-4 py-2 rounded-md bg-white text-black"
                            required
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block mb-2 text-white">Description</label>
                        <textarea
                            name="description"
                            value={product.description}
                            onChange={handleChange}
                            className="w-full px-4 py-2 rounded-md bg-white text-black h-24"
                            required
                        />
                    </div>

                    {/* Category Selector */}
                    <CategorySelector
                        categories={categories}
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

                        onSubCategoryChange={sub => setProduct(prev => ({ ...prev, subCategories: [sub] }))}
                    />

                    {product.category && productOptions[product.category] && (
                        <OptionSelector
                            category={product.category}
                            optionSet={productOptions[product.category] as OptionSet}
                            initialSelectedSizes={optionsPayload.availableSizes}
                            initialSelectedTypes={optionsPayload.availableTypes}
                            onChange={setOptionsPayload}
                        />
                    )}

                    {/* Price */}
                    <div>
                        <label className="block mb-2 text-white">Price (₹)</label>
                        <input
                            name="price"
                            type="number"
                            value={product.price}
                            onChange={handleChange}
                            className="w-full px-4 py-2 rounded-md bg-white text-black"
                            required
                        />
                    </div>

                    {/* Tags */}
                    <TagInput
                        tags={product.tags}
                        onAdd={t => setProduct(prev => ({ ...prev, tags: [...prev.tags, t] }))}
                        onRemove={i => setProduct(prev => ({ ...prev, tags: prev.tags.filter((_, idx) => idx !== i) }))}
                    />

                    {/* Image URLs */}
                    <ImageListInput
                        images={product.imageUrl}
                        onAdd={u => setProduct(prev => ({ ...prev, imageUrl: [...prev.imageUrl, u] }))}
                        onRemove={idx =>
                            setProduct(prev => ({
                                ...prev,
                                imageUrl: prev.imageUrl.filter((_, i) => i !== idx)
                            }))
                        }
                        folder={`${product.category}/${product.subCategories?.[0] ?? ''}`}
                    />

                    <ProductStatusToggles
                        outOfStock={product.outOfStock}
                        comingSoon={product.comingSoon}
                        onToggle={(field, value) => setProduct(prev => ({
                            ...prev,
                            [field]: value
                        }))}
                    />

                    {/* Update Button */}
                    <div className="flex justify-center mt-4">
                        <button
                            type="submit"
                            className="w-full px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-md flex items-center justify-center gap-2"
                        >
                            <FaSave size={20} />
                            <span className="text-lg font-medium">Save Product</span>
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default UpdateProduct;
