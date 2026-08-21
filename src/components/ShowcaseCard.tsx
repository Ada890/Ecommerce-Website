import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { type ShowcaseCardProps } from '@/types/type';
import { Link } from 'react-router-dom';
import { AiOutlineClose } from 'react-icons/ai';
import {ProductIcon} from "@components/HeroIcon.tsx";
import { Button } from '@/components/ui/Button';

const ShowcaseCard: React.FC<ShowcaseCardProps> = ({ title, items, previewCount = 4 }) => {
    const [isOpen, setIsOpen] = useState(false);
    const previewItems = items.slice(0, previewCount);

    const modal = (
        <div
            className="fixed inset-0 z-50 animate-fade-in bg-black/40 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
        >
            <div className="flex min-h-screen items-center justify-center p-4">
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={`${title} — all items`}
                    className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-card border border-line bg-surface-raised p-6 text-content-strong shadow-card-hover"
                    onClick={e => e.stopPropagation()}
                >
                    <button
                        onClick={() => setIsOpen(false)}
                        aria-label="Close dialog"
                        className="absolute -right-3 -top-3 rounded-full bg-surface-alt p-1.5 text-content shadow-md transition-colors hover:bg-khadi-300"
                    >
                        <AiOutlineClose size={18}/>
                    </button>

                    <h3 className="mb-5 text-center font-display text-xl font-semibold">
                        {title} — All Items
                    </h3>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-4">
                        {items.map((item, i) => {
                            const to = item.subCategory
                                ? `/category/${item.category}/${item.subCategory}`
                                : `/category/${item.category}`;
                            return (
                                <Link
                                    key={i}
                                    to={to}
                                    className="flex flex-col items-center rounded-xl bg-surface-alt p-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card"
                                >
                                    <span className="text-indigo-dye-700 dark:text-indigo-dye-300">
                                        {item.iconComponent ? (
                                            <item.iconComponent size={64} title={item.label} />
                                        ) : (
                                            <ProductIcon category={item.category} size={64} title={item.label} />
                                        )}
                                    </span>
                                    <p className="mt-1.5 text-sm font-medium">{item.label}</p>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="rounded-card border border-line bg-surface-raised p-4 text-content-strong shadow-card transition-shadow hover:shadow-card-hover sm:p-6">
            <h2 className="mb-3 font-display text-lg font-semibold sm:text-xl">{title}</h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-4">
                {previewItems.map((item, i) => {
                    const to = item.subCategory
                        ? `/category/${item.category}/${item.subCategory}`
                        : `/category/${item.category}`;
                    return (
                        <Link
                            key={i}
                            to={to}
                            className="group flex flex-col items-center rounded-xl bg-surface-alt p-3 transition-all duration-200 hover:-translate-y-0.5 hover:bg-khadi-200/70 hover:shadow-card dark:hover:bg-charcoal-900"
                        >
                            <span className="text-2xl text-content-strong transition-transform duration-200 group-hover:scale-110 sm:text-3xl">{item.icon}</span>
                            <p className="mt-1 text-sm font-medium">{item.label}</p>
                        </Link>
                    );
                })}
            </div>
            <div className="mt-4 text-right">
                <Button variant="ghost" size="sm" onClick={() => setIsOpen(true)} className="font-medium text-accent hover:bg-indigo-dye-50 dark:hover:bg-indigo-dye-950/60">
                    View all &rarr;
                </Button>
            </div>

            {isOpen && createPortal(modal, document.body)}
        </div>
    );
};

export default ShowcaseCard;
