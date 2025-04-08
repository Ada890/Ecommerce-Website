import React from 'react';
import { testimonials } from '../constants';

const Testimonial: React.FC = () => {
    return (
        <section className="py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {testimonials.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={idx}
                                className="bg-gray-100 dark:bg-gray-800 rounded-lg p-6 text-center shadow-md"
                            >
                                <Icon className="text-4xl text-blue-600 dark:text-blue-400 mx-auto mb-3" />
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    {item.title}
                                </h3>
                                <p className="text-gray-600 dark:text-gray-300">
                                    {item.description}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default Testimonial;
