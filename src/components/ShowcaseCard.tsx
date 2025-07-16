import React, { useContext, useState } from 'react';
import { createPortal } from 'react-dom';
import { ShowcaseCardProps } from '@/types/type';
import { Link } from 'react-router-dom';
import { AiOutlineClose } from 'react-icons/ai';
import MyContext from '@context/myContext.ts';


const ShowcaseCard: React.FC<ShowcaseCardProps> = ({ title, items, previewCount = 4 }) => {
    const { mode } = useContext(MyContext);
    const [isOpen, setIsOpen] = useState(false);
    const previewItems = items.slice(0, previewCount);

    const bgCard = mode === 'dark' ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900';
    const innerBg = mode === 'dark' ? 'bg-gray-700' : 'bg-gray-100';

    const modal = (
        <div className="fixed inset-0 z-50 bg-black/25 backdrop-blur-sm">
            <div className="flex min-h-screen items-center justify-center p-4">
                <div
                    className="
        relative w-full max-w-lg
        max-h-[90vh]        /* cap height to 90% of viewport */
        overflow-y-auto     /* scroll *inside* the modal */
        bg-white dark:bg-gray-800
        rounded-lg shadow-lg border
      "
                >
                    <div className={`${bgCard} relative p-6 rounded-lg shadow-lg border`}>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="absolute -top-3 -right-3 bg-gray-300 p-1 rounded-full hover:bg-gray-400 dark:bg-gray-600"
                        >
                            <AiOutlineClose size={20} className="text-gray-800 dark:text-gray-200"/>
                        </button>

                        <h3 className="text-lg font-bold mb-4 text-center">
                            {title} - All Items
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
                                        className={`flex flex-col items-center p-3 rounded-lg transition-shadow hover:shadow-lg ${innerBg}`}
                                    >
                                        <span className="text-2xl sm:text-3xl">{item.icon}</span>
                                        <p className="mt-1 text-sm text-center">{item.label}</p>
                                    </Link>
                                );
                            })}
                        </div>
                        </div>
                    </div>
                </div>
            </div>
            );

            return (
            <div className={`${bgCard} p-4 sm:p-6 rounded-lg shadow-sm transition`}>
                <h2 className="text-lg sm:text-xl font-semibold mb-3">{title}</h2>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-4">
                    {previewItems.map((item, i) => {
                        const to = item.subCategory
                            ? `/category/${item.category}/${item.subCategory}`
                            : `/category/${item.category}`;
                        return (
                            <Link
                                key={i}
                                to={to}
                                className={`flex flex-col items-center p-3 rounded-lg transition-shadow hover:shadow-lg ${innerBg}`}
                            >
                                <span className="text-2xl sm:text-3xl">{item.icon}</span>
                                <p className="mt-1 text-sm">{item.label}</p>
                            </Link>
                        );
                    })}
                </div>
                <div className="mt-3 text-right">
                    <button
                        onClick={() => setIsOpen(true)}
                        className={`
                        text-sm font-medium text-white
                        bg-indigo-600
                        px-4 py-2 rounded-lg
                        focus:outline-none focus:ring-4 focus:ring-indigo-300
                        transition-colors duration-200
                        hover:bg-indigo-700
                        animate-blink`}
                    >
                        View all &rarr;
                    </button>


                </div>

                {isOpen && createPortal(modal, document.body)}
            </div>
            );
};

export default ShowcaseCard;