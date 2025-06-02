import React, { useContext } from 'react';
import MyContext from '@context/myContext';
import { testimonials } from '../constants/constants.ts';

const Testimonial: React.FC = () => {
    const { mode } = useContext(MyContext);

    return (
        <section className={`py-8 px-4 sm:px-6 lg:px-8 ${mode === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
            <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {testimonials.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={idx}
                                className={`rounded-lg p-6 text-center shadow-md transition-colors duration-200 \
                                    ${mode === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'}`}
                            >
                                <Icon className={`text-4xl mx-auto mb-3 ${mode === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
                                <h3 className="text-lg font-semibold mb-2">
                                    {item.title}
                                </h3>
                                <p className={`${mode === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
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
