import React, {useState, useEffect, useContext} from 'react';
import { useNavigate } from 'react-router-dom';
import {FaSave} from 'react-icons/fa';
import {type Product, type Category, type ProductOptionsPayload} from '@/types/type.ts';
import { addDoc, collection, getDocs, serverTimestamp } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { fireDB } from '@/firebase/FirebaseConfig';
import logo from '@assets/logo.png';
import {TagInput} from "@components/admin/TagInput";
import {ImageListInput} from "@components/admin/ImageListInput";
import {CategorySelector} from "@components/admin/CategorySelector";
import {ProductStatusToggles} from "@components/admin/ProductStatusToggles.tsx";
import {initialProduct, productOptions} from "../../constants";
import MyContext from "@context/myContext.ts";
import OptionSelector from "@components/admin/OptionSelector.tsx";

const AddProduct: React.FC = () => {
    const { loadProducts } = useContext(MyContext);
    const navigate = useNavigate();
    const [categories, setCategories] = useState<Category[]>([]);

    const [product, setProduct] = useState<Product>(initialProduct);
    const [optionsPayload, setOptionsPayload] = useState<ProductOptionsPayload>({
        category: product.category,
        availableSizes: [],
        availableTypes: [],
    });

    useEffect(() => {
        const loadCategories = async () => {
            const snap = await getDocs(collection(fireDB, 'categories'));
            const cats: Category[] = snap.docs.map(doc => {
                const data = doc.data();
                return {
                    name: data.name,
                    subCategories: Array.isArray(data.subcategories) ? data.subcategories : [],
                };
            });
            setCategories(cats);
        };
        loadCategories();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setProduct(prev => ({
            ...prev,
            [name]: name === 'price' ? Number(value) : value,
        }));
    };

    useEffect(() => {
        setOptionsPayload({
            category: product.category,
            availableSizes: [],
            availableTypes: [],
        });
    }, [product.category]);

    const handleOptionsChange = (opts: ProductOptionsPayload) => {
        setOptionsPayload(opts);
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

        const id = toast.loading('Adding product...');
        try {
            await addDoc(collection(fireDB, 'products'), {
                ...product,
                options: optionsPayload,
                time: serverTimestamp()});
            toast.success('Product added!', { id });
            await loadProducts();
            navigate('/dashboard');
        } catch {
            toast.error('Failed to add product', { id });
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[url('/src/assets/bg_2.jpg')] bg-cover py-12 px-4">
            <div className="w-full max-w-lg p-8 bg-blue-950/85 backdrop-blur-md text-white rounded-lg shadow-lg">
                <div className="flex justify-center mb-6">
                    <img src={logo} alt="Logo" className="h-12" />
                </div>
                <h1 className="text-3xl font-bold text-center mb-6">Add New Product</h1>
                <form onSubmit={handleSubmit} className="space-y-6">

                    {/* Title */}
                    <div>
                        <label className="block mb-2 text-white">Title</label>
                        <input
                            name="title"
                            onChange={handleChange}
                            value={product.title}
                            className="w-full px-4 py-2 rounded-md bg-white text-black"
                            required
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block mb-2 text-white">Description</label>
                        <textarea
                            name="description"
                            onChange={handleChange}
                            value={product.description}
                            className="w-full px-4 py-2 rounded-md bg-white text-black h-24"
                            required
                        />
                    </div>

                    <CategorySelector
                        categories={categories}
                        selectedCategory={product.category}
                        selectedSubCategory={product.subCategories?.[0] || ''}
                        onCategoryChange={cat => setProduct(prev => ({ ...prev, category: cat }))}
                        onSubCategoryChange={sub => setProduct(prev => ({ ...prev, subCategories: [sub] }))}
                    />

                    {product.category && productOptions[product.category] && (
                        <OptionSelector
                            category={product.category}
                            optionSet={productOptions[product.category]}
                            initialSelectedSizes={optionsPayload.availableSizes}
                            initialSelectedTypes={optionsPayload.availableTypes}
                            onChange={handleOptionsChange}
                        />
                    )}

                    {/* Price */}
                    <div>
                        <label className="block mb-2 text-white">
                            {product.category === 'Fabrics' ? 'Price (₹/meter)' : 'Price (₹)'}
                        </label>
                        <input
                            name="price"
                            type="number"
                            onChange={handleChange}
                            value={product.price}
                            className="w-full px-4 py-2 rounded-md bg-white text-black"
                            required
                        />
                    </div>

                    <TagInput
                        tags={product.tags}
                        onAdd={t => setProduct(prev => ({ ...prev, tags: [...prev.tags, t] }))}
                        onRemove={i => setProduct(prev => ({ ...prev, tags: prev.tags.filter((_, idx) => idx !== i) }))}
                    />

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

                    {/* Save Button */}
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

export default AddProduct;
