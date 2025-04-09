// pages/AddProduct.tsx
import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaPlusCircle } from 'react-icons/fa';
import { Product } from '../../types/type.ts';
import MyContext from '@context/myContext';

const AddProduct: React.FC = () => {
    const { mode } = useContext(MyContext);
    const navigate = useNavigate();

    const [product, setProduct] = useState<Omit<Product, 'id'>>({
        title: '',
        description: '',
        price: 0,
        tags: [],
        imageUrl: [],
    });

    const [tagInput, setTagInput] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setProduct(prev => ({ ...prev, [name]: name === 'price' ? Number(value) : value }));
    };

    const handleTagAdd = () => {
        if (tagInput && !product.tags.includes(tagInput)) {
            setProduct(prev => ({ ...prev, tags: [...prev.tags, tagInput] }));
            setTagInput('');
        }
    };

    const handleImageAdd = (url: string) => {
        if (url) setProduct(prev => ({ ...prev, imageUrl: [...(prev.imageUrl || []), url] }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('Submitted Product:', product);
        // Ideally push this to a DB or global state then navigate
        navigate('/');
    };

    return (
        <div
            className={`min-h-screen flex items-center justify-center p-4 ${
                mode === 'dark' ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'
            }`}
        >
            <div className="w-full max-w-lg bg-gray-50 dark:bg-gray-800 shadow-md rounded-lg p-8">
                <h1 className="text-3xl font-bold text-center mb-6 dark:text-white">Add New Product</h1>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="title" className="block mb-2 font-medium dark:text-white">
                            Title
                        </label>
                        <input
                            id="title"
                            name="title"
                            type="text"
                            placeholder="Product title"
                            value={product.title}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="description" className="block mb-2 font-medium dark:text-white">
                            Description
                        </label>
                        <textarea
                            id="description"
                            name="description"
                            placeholder="Product description"
                            value={product.description}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border rounded-md h-24 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="price" className="block mb-2 font-medium dark:text-white">
                            Price (₹)
                        </label>
                        <input
                            id="price"
                            name="price"
                            type="number"
                            placeholder="0"
                            value={product.price}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
                            required
                        />
                    </div>
                    {/* Tags */}
                    <div>
                        <label className="block mb-2 font-medium dark:text-white">Tags</label>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                placeholder="Add tag"
                                value={tagInput}
                                onChange={(e) => setTagInput(e.target.value)}
                                className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
                            />
                            <button
                                type="button"
                                onClick={handleTagAdd}
                                className="flex-shrink-0 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition"
                            >
                                Add
                            </button>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2">
                            {product.tags.map((tag, i) => (
                                <span
                                    key={i}
                                    className="px-2 py-1 text-sm bg-blue-200 dark:bg-blue-800 text-blue-900 dark:text-blue-200 rounded-full"
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>
                    {/* Image URLs */}
                    <div>
                        <label htmlFor="imageUrl" className="block mb-2 font-medium dark:text-white">
                            Image URL
                        </label>
                        <input
                            id="imageUrl"
                            type="text"
                            placeholder="Enter image URL and then click outside"
                            onBlur={(e) => handleImageAdd(e.target.value)}
                            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
                        />
                        <div className="flex gap-2 mt-2 overflow-x-auto">
                            {product.imageUrl?.map((url, i) => (
                                <img
                                    key={i}
                                    src={url}
                                    alt="preview"
                                    className="w-20 h-20 object-cover rounded border"
                                />
                            ))}
                        </div>
                    </div>
                    <button
                        type="submit"
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-md transition"
                    >
                        <FaPlusCircle size={20} />
                        <span>Add Product</span>
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AddProduct;
