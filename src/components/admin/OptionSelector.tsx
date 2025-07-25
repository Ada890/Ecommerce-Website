import React, { useState, useEffect } from 'react';
import type { SizeOption, OptionSelectorProps } from '@/types/type';



const OptionSelector: React.FC<OptionSelectorProps> = ({
                                                           category,
                                                           optionSet,
                                                           initialSelectedSizes = [],
                                                           initialSelectedTypes = [],
                                                           onChange,
                                                       }) => {
    const { sizes, types = [] } = optionSet;

    const [selectedSizes, setSelectedSizes] = useState<string[]>(initialSelectedSizes);
    const [selectedTypes, setSelectedTypes] = useState<string[]>(initialSelectedTypes);

    // propagate to parent whenever selections change
    useEffect(() => {
        onChange({
            category,
            availableSizes: selectedSizes,
            availableTypes: selectedTypes,
        });
    }, [category, selectedSizes, selectedTypes, onChange]);

    const toggleSize = (primary: string) => {
        setSelectedSizes(curr =>
            curr.includes(primary)
                ? curr.filter(p => p !== primary)
                : [...curr, primary]
        );
    };

    const toggleType = (t: string) => {
        setSelectedTypes(curr =>
            curr.includes(t)
                ? curr.filter(x => x !== t)
                : [...curr, t]
        );
    };

    return (
        <div className="space-y-6">
            {/* Sizes */}
            <div>
                <h2 className="text-lg font-medium mb-2">Available Sizes for {category}</h2>
                <div className="flex flex-wrap gap-2">
                    {sizes.map((opt: SizeOption) => {
                        const active = selectedSizes.includes(opt.primary);
                        return (
                            <button
                                type="button"
                                key={opt.primary}
                                onClick={() => toggleSize(opt.primary)}
                                className={`px-3 py-1 border rounded-md ${
                                    active
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-white text-gray-900 dark:bg-gray-800 dark:text-gray-100'
                                }`}
                            >
                                <div className="flex flex-col items-center">
                                    <span className="text-sm font-medium">{opt.primary}</span>
                                    {opt.secondary && (
                                        <span className="text-xs text-gray-500 dark:text-gray-400">
                      {opt.secondary}
                    </span>
                                    )}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Types (if any) */}
            {types.length > 0 && (
                <div>
                    <h2 className="text-lg font-medium mb-2">Available Types for {category}</h2>
                    <div className="flex flex-wrap gap-2">
                        {types.map(t => {
                            const active = selectedTypes.includes(t);
                            return (
                                <button
                                    type="button"
                                    key={t}
                                    onClick={() => toggleType(t)}
                                    className={`px-3 py-1 border rounded-md ${
                                        active
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-white text-gray-900 dark:bg-gray-800 dark:text-gray-100'
                                    }`}
                                >
                                    {t}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

export default OptionSelector;
