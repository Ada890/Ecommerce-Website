import React, { useState } from 'react';
import type { SizeOption, OptionSelectorProps } from '@/types/type';

const EMPTY_SELECTION: string[] = [];

const OptionSelector: React.FC<OptionSelectorProps> = ({
    category,
    optionSet,
    initialSelectedSizes = EMPTY_SELECTION,
    initialSelectedTypes = EMPTY_SELECTION,
    onChange,
}) => {
    const { sizes, types = [] } = optionSet;

    const [selectedSizes, setSelectedSizes] = useState<string[]>(initialSelectedSizes);
    const [selectedTypes, setSelectedTypes] = useState<string[]>(initialSelectedTypes);

    const emit = (nextSizes: string[], nextTypes: string[]) => {
        onChange({
            category,
            availableSizes: nextSizes,
            availableTypes: nextTypes,
        });
    };

    const toggleSize = (primary: string) => {
        const next = selectedSizes.includes(primary)
            ? selectedSizes.filter(p => p !== primary)
            : [...selectedSizes, primary];
        setSelectedSizes(next);
        emit(next, selectedTypes);
    };

    const toggleType = (t: string) => {
        const next = selectedTypes.includes(t)
            ? selectedTypes.filter(x => x !== t)
            : [...selectedTypes, t];
        setSelectedTypes(next);
        emit(selectedSizes, next);
    };

    return (
        <div className="space-y-5 rounded-xl border border-line bg-surface-alt p-4">
            <div>
                <h2 className="mb-2.5 text-sm font-semibold text-content-strong">
                    Available Sizes for {category}
                </h2>
                <div className="flex flex-wrap gap-2">
                    {sizes.map((opt: SizeOption) => {
                        const active = selectedSizes.includes(opt.primary);
                        return (
                            <button
                                type="button"
                                key={opt.primary}
                                aria-pressed={active}
                                onClick={() => toggleSize(opt.primary)}
                                className={`rounded-xl border px-3 py-1.5 text-sm transition-colors ${
                                    active
                                        ? 'border-indigo-dye-700 bg-indigo-dye-700 text-white dark:bg-indigo-dye-500 dark:text-charcoal-950'
                                        : 'border-line bg-surface-raised text-content-strong hover:bg-surface'
                                }`}
                            >
                                <span className="block font-medium">{opt.primary}</span>
                                {opt.secondary && (
                                    <span
                                        className={`block text-xs ${
                                            active ? 'opacity-80' : 'text-content-muted'
                                        }`}
                                    >
                                        {opt.secondary}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {types.length > 0 && (
                <div>
                    <h2 className="mb-2.5 text-sm font-semibold text-content-strong">
                        Available Types for {category}
                    </h2>
                    <div className="flex flex-wrap gap-2">
                        {types.map(t => {
                            const active = selectedTypes.includes(t);
                            return (
                                <button
                                    type="button"
                                    key={t}
                                    aria-pressed={active}
                                    onClick={() => toggleType(t)}
                                    className={`rounded-xl border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                                        active
                                            ? 'border-indigo-dye-700 bg-indigo-dye-700 text-white dark:bg-indigo-dye-500 dark:text-charcoal-950'
                                            : 'border-line bg-surface-raised text-content-strong hover:bg-surface'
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