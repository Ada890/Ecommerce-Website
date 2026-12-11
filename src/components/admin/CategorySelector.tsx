import React, { useMemo, useState } from 'react';
import { FaPlusCircle } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { addDoc, collection } from 'firebase/firestore';
import { fireDB } from '@/firebase/FirebaseConfig';
import type { Category, CategorySelectorProps } from '@/types/type';
import { FieldLabel, Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export const CategorySelector: React.FC<CategorySelectorProps> = ({
    categories,
    selectedCategory,
    selectedSubCategory,
    onCategoryChange,
    onSubCategoryChange,
}) => {
    const [addedCats, setAddedCats] = useState<Category[]>([]);
    const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState('');

    // Merge locally-created categories with the live Firestore list without syncing state in an effect.
    const localCats = useMemo(() => {
        const known = new Set(categories.map(c => c.name));
        return [...categories, ...addedCats.filter(c => !known.has(c.name))];
    }, [addedCats, categories]);

    const current = localCats.find(c => c.name === selectedCategory);
    const subcats = current?.subCategories ?? [];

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
            setAddedCats(prev => [...prev, { name, subCategories: [] }]);
            onCategoryChange(name);
            setShowNewCategoryInput(false);
            setNewCategoryName('');
            toast.success('Category added');
        } catch {
            toast.error('Failed to add category');
        }
    };

    const selectClass =
        'h-11 w-full rounded-xl border border-line bg-surface-raised px-4 text-sm text-content-strong shadow-sm transition-colors focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent';

    return (
        <div className="space-y-4">
            <div>
                <FieldLabel htmlFor="admin-category">Category</FieldLabel>
                <select
                    id="admin-category"
                    value={showNewCategoryInput ? 'Other' : selectedCategory}
                    onChange={handleCategorySelect}
                    className={selectClass}
                    required
                >
                    <option value="" disabled>
                        Select category
                    </option>
                    {localCats.map(c => (
                        <option key={c.name} value={c.name}>
                            {c.name}
                        </option>
                    ))}
                    <option value="Other">+ Add New Category…</option>
                </select>
            </div>

            {showNewCategoryInput && (
                <div>
                    <FieldLabel htmlFor="admin-new-category">New Category Name</FieldLabel>
                    <div className="flex gap-2">
                        <Input
                            id="admin-new-category"
                            value={newCategoryName}
                            onChange={e => setNewCategoryName(e.target.value)}
                            placeholder="Enter category name"
                        />
                        <Button type="button" onClick={handleAddCategory}>
                            <FaPlusCircle size={18} />
                            <span>Add</span>
                        </Button>
                    </div>
                </div>
            )}

            {selectedCategory && subcats.length > 0 && !showNewCategoryInput && (
                <div>
                    <FieldLabel htmlFor="admin-subcategory">Subcategory</FieldLabel>
                    <select
                        id="admin-subcategory"
                        value={selectedSubCategory || ''}
                        onChange={e => onSubCategoryChange(e.target.value)}
                        className={selectClass}
                        required
                    >
                        <option value="" disabled>
                            Select subcategory
                        </option>
                        {subcats.map(sub => (
                            <option key={sub} value={sub}>
                                {sub}
                            </option>
                        ))}
                    </select>
                </div>
            )}
        </div>
    );
};