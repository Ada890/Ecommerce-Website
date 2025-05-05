import React, { useState } from 'react';
import { FaImage, FaTimes } from 'react-icons/fa';
import { ImageListInputProps } from '@/types/type.ts';

export const ImageListInput: React.FC<ImageListInputProps & { label?: string }> = ({ images, onAdd, onRemove, placeholder = 'Enter image URL', label = 'Image URLs' }) => {
    const [input, setInput] = useState('');

    const handleAdd = () => {
        const url = input.trim();
        if (url && !images.includes(url)) {
            onAdd(url);
            setInput('');
        }
    };

    return (
        <div>
            <label className="block mb-2 text-white">{label}</label>
            <div className="flex gap-2">
                <input
                    type="text"
                    className="flex-grow px-4 py-2 rounded-md bg-white text-black"
                    placeholder={placeholder}
                    value={input}
                    onChange={e => setInput(e.target.value)}
                />
                <button
                    type="button"
                    onClick={handleAdd}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md"
                >
                    <FaImage />
                </button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
                {images.map((url, idx) => (
                    <div key={idx} className="relative w-24 h-24 border rounded overflow-hidden">
                        <img src={url} alt={`preview-${idx}`} className="w-full h-full object-cover" />
                        <FaTimes
                            onClick={() => onRemove(idx)}
                            className="absolute top-1 right-1 p-1 bg-white rounded-full cursor-pointer hover:bg-red-200"
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};
