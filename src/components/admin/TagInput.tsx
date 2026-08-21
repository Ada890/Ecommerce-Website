import React, { useState } from 'react';
import { FaTag, FaTimes } from 'react-icons/fa';
import { type TagInputProps } from '@/types/type.ts';

export const TagInput: React.FC<TagInputProps & { label?: string }> = ({ tags, onAdd, onRemove, placeholder = 'Add tag', label = 'Tags' }) => {
    const [input, setInput] = useState('');

    const handleAdd = () => {
        const t = input.trim();
        if (t && !tags.includes(t)) {
            onAdd(t);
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
                    <FaTag />
                </button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
                {tags.map((tag, idx) => (
                    <span key={idx} className="flex items-center gap-1 px-2 py-1 bg-blue-200 text-blue-900 rounded-full">
            {tag}
                        <FaTimes
                            className="cursor-pointer"
                            onClick={() => onRemove(idx)}
                        />
          </span>
                ))}
            </div>
        </div>
    );
};
