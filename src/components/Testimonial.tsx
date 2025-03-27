import React from 'react';
import { FaMedal, FaGem, FaHandshake } from 'react-icons/fa';

const Testimonial: React.FC = () => {
    return (
        <section className="py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Experience */}
                    <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-6 text-center shadow-md">
                        <FaMedal className="text-4xl text-blue-600 dark:text-blue-400 mx-auto mb-3" />
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">20+ Experience</h3>
                        <p className="text-gray-600 dark:text-gray-300">Years of expertise in the industry.</p>
                    </div>

                    {/* Premium Product */}
                    <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-6 text-center shadow-md">
                        <FaGem className="text-4xl text-blue-600 dark:text-blue-400 mx-auto mb-3" />
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Premium Product</h3>
                        <p className="text-gray-600 dark:text-gray-300">Top-quality materials for best comfort.</p>
                    </div>

                    {/* Customer Trust */}
                    <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-6 text-center shadow-md">
                        <FaHandshake className="text-4xl text-blue-600 dark:text-blue-400 mx-auto mb-3" />
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Customer Trust</h3>
                        <p className="text-gray-600 dark:text-gray-300">Thousands of happy customers.</p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Testimonial;
