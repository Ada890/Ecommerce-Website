import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FaPlusCircle, FaTag, FaImage, FaTimes } from 'react-icons/fa';
import { Product } from '@/types/type.ts';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { fireDB } from '@/firebase/FirebaseConfig.tsx';
import logo from '@assets/logo.png';

const UpdateProduct: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [tagInput, setTagInput] = useState('');
    const [imageInput, setImageInput] = useState('');
    const [product, setProduct] = useState<Product>({
        title: '',
        description: '',
        price: 0,
        tags: [],
        imageUrl: [],
        time: serverTimestamp(),
        date: new Date().toLocaleString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
    });

    useEffect(() => {
        if (!id) return;
        const fetchProduct = async () => {
            const docRef = doc(fireDB, 'products', id);
            const snapshot = await getDoc(docRef);
            if (snapshot.exists()) {
                setProduct(snapshot.data() as Product);
            } else {
                toast.error('Product not found');
                navigate('/dashboard');
            }
        };
        fetchProduct();
    }, [id]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setProduct(prev => ({ ...prev, [name]: name === 'price' ? Number(value) : value }));
    };
    const handleTagAdd = () => {
        if (tagInput.trim() && !product.tags.includes(tagInput.trim())) {
            setProduct(prev => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
            setTagInput('');
        }
    };
    const handleTagRemove = (idx: number) => {
        setProduct(prev => ({ ...prev, tags: prev.tags.filter((_, i) => i !== idx) }));
    };
    const handleImageAdd = () => {
        if (imageInput.trim() && !product.imageUrl.includes(imageInput.trim())) {
            setProduct(prev => ({ ...prev, imageUrl: [...prev.imageUrl, imageInput.trim()] }));
            setImageInput('');
        }
    };
    const handleImageRemove = (idx: number) => {
        setProduct(prev => ({ ...prev, imageUrl: prev.imageUrl.filter((_, i) => i !== idx) }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!product.title || !product.description || product.price <= 0 || product.tags.length === 0 || product.imageUrl.length === 0) {
            return toast.error('All fields are required');
        }
        const toastId = toast.loading('Updating product...');
        try {
            const docRef = doc(fireDB, 'products', id!);
            await updateDoc(docRef, { ...product, time: serverTimestamp() });
            toast.success('Product updated successfully!', { id: toastId });
            navigate('/dashboard');
        } catch {
            toast.error('Failed to update product.', { id: toastId });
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
                    <div>
                        <label htmlFor="title" className="block mb-2 font-medium text-white">Title</label>
                        <input id="title" name="title" type="text" value={product.title} onChange={handleChange} className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white text-black" required />
                    </div>
                    <div>
                        <label htmlFor="description" className="block mb-2 font-medium text-white">Description</label>
                        <textarea id="description" name="description" value={product.description} onChange={handleChange} className="w-full px-4 py-2 border rounded-md h-24 focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white text-black" required />
                    </div>
                    <div>
                        <label htmlFor="price" className="block mb-2 font-medium text-white">Price (₹)</label>
                        <input id="price" name="price" type="number" value={product.price} onChange={handleChange} className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white text-black" required />
                    </div>
                    <div>
                        <label className="block mb-2 font-medium text-white">Tags</label>
                        <div className="flex gap-2">
                            <input type="text" placeholder="Add tag" value={tagInput} onChange={e => setTagInput(e.target.value)} className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white text-black" />
                            <button type="button" onClick={handleTagAdd} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md"><FaTag /></button>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2">
                            {product.tags.map((tag, i) => <span key={i} className="flex items-center gap-1 px-2 py-1 text-sm bg-blue-200 text-blue-900 rounded-full">{tag}<FaTimes className="cursor-pointer" onClick={() => handleTagRemove(i)} /></span>)}
                        </div>
                    </div>
                    <div>
                        <label className="block mb-2 font-medium text-white">Image URLs</label>
                        <div className="flex gap-2">
                            <input type="text" placeholder="Enter image URL" value={imageInput} onChange={e => setImageInput(e.target.value)} className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white text-black" />
                            <button type="button" onClick={handleImageAdd} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md"><FaImage /></button>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2">
                            {product.imageUrl.map((url, i) => <div key={i} className="relative w-24 h-24 border rounded overflow-hidden"><img src={url} alt="preview" className="w-full h-full object-cover" /><FaTimes className="absolute top-1 right-1 p-1 text-black bg-white rounded-full shadow cursor-pointer hover:bg-red-200" onClick={() => handleImageRemove(i)} size={18} /></div>)}
                        </div>
                    </div>
                    <button type="submit" className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-md"><FaPlusCircle size={20} /><span>Update Product</span></button>
                </form>
            </div>
        </div>
    );
};

export default UpdateProduct;
