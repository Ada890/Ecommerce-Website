import React from 'react';

const Card: React.FC = () => {
    return (
        <div className="max-w-sm rounded overflow-hidden shadow-lg bg-white">
            <img
                className="w-full"
                src="https://via.placeholder.com/400x200"
                alt="Sample"
            />
            <div className="px-6 py-4">
                <div className="font-bold text-xl mb-2">Tailwind CSS Card</div>
                <p className="text-gray-700 text-base">
                    This is a sample card component styled with Tailwind CSS in a React TypeScript project.
                </p>
            </div>
            <div className="px-6 pt-4 pb-2">
                <span className="inline-block bg-gray-200 rounded-full px-3 py-1 text-sm font-semibold text-gray-700 mr-2 mb-2">#react</span>
                <span className="inline-block bg-gray-200 rounded-full px-3 py-1 text-sm font-semibold text-gray-700 mr-2 mb-2">#typescript</span>
                <span className="inline-block bg-gray-200 rounded-full px-3 py-1 text-sm font-semibold text-gray-700 mr-2 mb-2">#tailwindcss</span>
            </div>
        </div>
    );
};

export default Card;
