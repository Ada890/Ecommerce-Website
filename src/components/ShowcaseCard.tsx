import React, { useState } from 'react';
import type { ShowcaseCardProps } from '@/types/type';
import { Link } from 'react-router-dom';
import { ProductIcon } from '@components/HeroIcon';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/utility/cn';

const ShowcaseCard: React.FC<ShowcaseCardProps> = ({
    title,
    items,
    previewCount = 4,
    className,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const previewItems = items.slice(0, previewCount);

    return (
        <div
            className={cn(
                'flex flex-col justify-center rounded-card border border-line bg-surface-raised p-4 text-content-strong shadow-card transition-shadow hover:shadow-card-hover sm:p-6',
                className,
            )}
        >
            {/* Title and action share one row so “View all” sits inline. */}
            <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold sm:text-xl">{title}</h2>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsOpen(true)}
                    className="shrink-0 font-medium text-accent hover:bg-indigo-dye-50 dark:hover:bg-indigo-dye-950/60"
                >
                    View all &rarr;
                </Button>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-4">
                {previewItems.map(item => {
                    const to = item.subCategory
                        ? `/category/${item.category}/${item.subCategory}`
                        : `/category/${item.category}`;
                    return (
                        <Link
                            key={`${item.category}-${item.subCategory ?? item.label}`}
                            to={to}
                            className="group flex flex-col items-center rounded-xl bg-surface-alt p-3 transition-all duration-200 hover:-translate-y-0.5 hover:bg-khadi-200/70 hover:shadow-card dark:hover:bg-charcoal-900"
                        >
                            <span className="text-2xl text-content-strong transition-transform duration-200 group-hover:scale-110 sm:text-3xl">
                                {item.icon}
                            </span>
                            <p className="mt-1 text-sm font-medium">{item.label}</p>
                        </Link>
                    );
                })}
            </div>

            <Modal
                open={isOpen}
                onClose={() => setIsOpen(false)}
                title={`${title} — All Categories`}
                maxWidthClass="max-w-xl"
            >
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                    {items.map(item => {
                        const to = item.subCategory
                            ? `/category/${item.category}/${item.subCategory}`
                            : `/category/${item.category}`;
                        return (
                            <Link
                                key={`${item.category}-${item.subCategory ?? item.label}`}
                                to={to}
                                onClick={() => setIsOpen(false)}
                                className="flex flex-col items-center rounded-xl bg-surface-alt p-3 text-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card"
                            >
                                <span className="text-indigo-dye-700 dark:text-indigo-dye-300">
                                    {item.iconComponent ? (
                                        <item.iconComponent size={60} title={item.label} />
                                    ) : (
                                        <ProductIcon category={item.category} size={60} title={item.label} />
                                    )}
                                </span>
                                <p className="mt-2 text-xs font-medium text-content-strong sm:text-sm">
                                    {item.label}
                                </p>
                            </Link>
                        );
                    })}
                </div>
            </Modal>
        </div>
    );
};

export default ShowcaseCard;