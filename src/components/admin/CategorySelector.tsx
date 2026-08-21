import React, { useState, useEffect } from 'react';
import { FaPlusCircle } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { addDoc, collection } from 'firebase/firestore';
import { fireDB } from '@/firebase/FirebaseConfig.tsx';
import {type Category, type CategorySelectorProps} from "@/types/type.ts";



export const CategorySelector: React.FC<CategorySelectorProps> = ({
                                                                      categories,
                                                                      selectedCategory,
                                                                      selectedSubCategory,
                                                                      onCategoryChange,
                                                                      onSubCategoryChange,
                                                                  }) => {
    // local copy so new categories appear immediately
    const [localCats, setLocalCats] = useState<Category[]>(categories);
    const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState('');

    // sync when parent categories change
    useEffect(() => {
        setLocalCats(categories);
    }, [categories]);

    // derive subcategories for the currently selected category
    const current = localCats.find(c => c.name === selectedCategory);
    const subcats = current?.subCategories || [];

    const handleCategorySelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const val = e.target.value;
        if (val === 'Other') {
            setShowNewCategoryInput(true);
            onCategoryChange('');
        } else {
            setShowNewCategoryInput(false);
            onCategoryChange(val);
            onSubCategoryChange('');
        }
    };

    const handleAddCategory = async () => {
        const name = newCategoryName.trim();
        if (!name) return;
        try {
            await addDoc(collection(fireDB, 'categories'), { name, subcategories: [] });
            // add to local list so dropdown updates immediately
            setLocalCats(prev => [...prev, { name, subCategories: [] }]);
            onCategoryChange(name);
            setShowNewCategoryInput(false);
            setNewCategoryName('');
            toast.success('Category added');
        } catch (err) {
            console.error(err);
            toast.error('Failed to add category');
        }
    };

    return (
        <div>
            <label className="block mb-2 text-white">Category</label>
            <select
                value={showNewCategoryInput ? 'Other' : selectedCategory}
                onChange={handleCategorySelect}
                className="w-full px-4 py-2 rounded-md bg-white text-black"
                required
            >
                <option value="" disabled>Select category</option>
                {localCats.map(c => (
                    <option key={c.name} value={c.name}>{c.name}</option>
                ))}
                <option value="Other">Other</option>
            </select>

            {showNewCategoryInput && (
                <div className="mt-3">
                    <label className="block mb-2 text-white">New Category</label>
                    <div className="flex gap-2">
                        <input
                            value={newCategoryName}
                            onChange={e => setNewCategoryName(e.target.value)}
                            className="flex-grow px-4 py-2 rounded-md bg-white text-black"
                        />
                        <button
                            type="button"
                            onClick={handleAddCategory}
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md"
                        >
                            <FaPlusCircle size={20} />
                        </button>
                    </div>
                </div>
            )}

            {selectedCategory && subcats.length > 0 && !showNewCategoryInput && (
                <div className="mt-4">
                    <label className="block mb-2 text-white">Subcategory</label>
                    <select
                        value={selectedSubCategory || ''}
                        onChange={e => onSubCategoryChange(e.target.value)}
                        className="w-full px-4 py-2 rounded-md bg-white text-black"
                        required
                    >
                        <option value="" disabled>Select subcategory</option>
                        {subcats.map(sub => (
                            <option key={sub} value={sub}>{sub}</option>
                        ))}
                    </select>
                </div>
            )}
        </div>
    );
};
