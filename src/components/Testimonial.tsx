import React from 'react';
import { testimonials } from '../constants/constants.ts';

const Testimonial: React.FC = () => {
    return (
        <section className="border-t border-line bg-surface-alt px-4 py-14 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
                <h2 className="sr-only">Why customers trust us</h2>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    {testimonials.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={idx}
                                className="group rounded-card border border-line bg-surface-raised p-7 text-center shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
                            >
                                <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-dye-100 text-indigo-dye-700 transition-transform duration-300 group-hover:scale-110 dark:bg-indigo-dye-950 dark:text-indigo-dye-300">
                                    <Icon className="text-xl" aria-hidden />
                                </span>
                                <h3 className="font-display text-lg font-semibold text-content-strong">
                                    {item.title}
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed text-content-muted">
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
