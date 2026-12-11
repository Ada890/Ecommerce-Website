import React, { useState } from 'react';
import { FaTag, FaTimes } from 'react-icons/fa';
import type { TagInputProps } from '@/types/type';
import { FieldLabel, Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Card';

export const TagInput: React.FC<TagInputProps> = ({
    tags,
    onAdd,
    onRemove,
    placeholder = 'Add tag (e.g. top-collection, shirt)',
    label = 'Tags',
}) => {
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
            <FieldLabel htmlFor="admin-tag-input">{label}</FieldLabel>
            <div className="flex gap-2">
                <Input
                    id="admin-tag-input"
                    type="text"
                    placeholder={placeholder}
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => {
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAdd();
                        }
                    }}
                />
                <Button type="button" variant="secondary" onClick={handleAdd} aria-label="Add tag">
                    <FaTag />
                    <span>Add</span>
                </Button>
            </div>
            {tags.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-2">
                    {tags.map((tag, idx) => (
                        <Badge key={tag} variant="default" className="gap-1.5 py-1 pl-3 pr-2">
                            <span>{tag}</span>
                            <button
                                type="button"
                                aria-label={`Remove tag ${tag}`}
                                onClick={() => onRemove(idx)}
                                className="rounded-full p-0.5 transition-colors hover:bg-black/10"
                            >
                                <FaTimes size={10} />
                            </button>
                        </Badge>
                    ))}
                </div>
            )}
        </div>
    );
};