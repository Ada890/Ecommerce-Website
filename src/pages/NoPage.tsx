import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import Layout from '@components/Layout.tsx';
import MyContext from '@context/myContext';
import { FiArrowLeft } from 'react-icons/fi';

const NoPage: React.FC = () => {
    const { mode } = useContext(MyContext);

    // background gradients for light/dark mode
    const bgClass = mode === 'dark'
        ? 'bg-gradient-to-br from-gray-800 via-gray-900 to-black'
        : 'bg-gradient-to-br from-purple-200 via-pink-200 to-yellow-200';

    // Adjust text color for better contrast in light mode
    const titleColor = mode === 'dark' ? 'text-white' : 'text-blue-900';
    const subTextColor = mode === 'dark' ? 'text-gray-400' : 'text-gray-700';
    const linkColor = mode === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-500';

    return (
        <Layout>
            <div className={`relative flex items-center justify-center min-h-screen px-4 py-12 ${bgClass} rounded-xl`}>
                {/* Decorative stars (SVG) */}
                <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
                    <circle cx="20%" cy="25%" r="2" fill={mode === 'dark' ? '#fff' : '#555'} className="animate-pulse" />
                    <circle cx="70%" cy="40%" r="1.5" fill={mode === 'dark' ? '#fff' : '#555'} className="animate-pulse" />
                    <circle cx="50%" cy="75%" r="3" fill={mode === 'dark' ? '#fff' : '#555'} className="animate-pulse" />
                </svg>

                {/* Content card */}
                <div className="relative bg-opacity-70 bg-white dark:bg-gray-900 dark:bg-opacity-50 rounded-xl p-8 shadow-lg max-w-md w-full text-center">
                    <h1 className={`text-8xl font-extrabold ${titleColor}`}>404</h1>
                    <p className={`mt-4 text-2xl font-semibold ${titleColor}`}>Page Not Found</p>
                    <p className={`mt-2 text-sm ${subTextColor}`}>Sorry, we couldn’t find the page you’re looking for.</p>

                    {/* Text-only back link with icon */}
                    <Link
                        to="/"
                        className={`mt-6 inline-flex items-center space-x-2 ${linkColor} font-bold text-lg transition-colors duration-300`}
                    >
                        <FiArrowLeft />
                        <span>Go Back Home</span>
                    </Link>
                </div>
            </div>
        </Layout>
    );
};

export default NoPage;
