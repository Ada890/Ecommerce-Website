import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import {FaEnvelope, FaPhone, FaMapMarkerAlt, FaDev} from 'react-icons/fa';
import logo from '@assets/logo.png';
import MyContext from '@context/myContext.ts';
import {
    STORE_NAME,
    SUPPORT,
    quickLinks, DEVELOPER,
} from '../constants/constants.ts';

const Footer: React.FC = () => {
    const { mode } = useContext(MyContext);

    return (
        <footer
            className={`transition-colors ${mode === 'dark' ? 'bg-gray-900 text-gray-200' : 'bg-gray-100 text-gray-700'}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {/* Left Card */}
                    <div
                        className={`${mode === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'} p-6 rounded-lg md:col-span-1 flex flex-col justify-center shadow-md`}>
                        <div className="mb-4 flex items-center space-x-2">
                            <img src={logo} alt="Logo" className="h-8 w-auto"/>
                            <h2 className="text-xl font-bold">{STORE_NAME}</h2>
                        </div>
                        <p className="text-sm"> {SUPPORT.coreValues} </p>
                    </div>

                    {/* Right Columns */}
                    <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-6">
                        {/* Get In Touch */}
                        <div>
                            <h3 className="text-lg font-semibold mb-3">Get In Touch</h3>
                            <ul className="space-y-3 text-sm">
                                <li>
                                    <Link to={`mailto:${SUPPORT.email}`}
                                          className="flex items-center space-x-2 hover:text-blue-600">
                                        <FaEnvelope className="text-blue-600"/>
                                        <span>{SUPPORT.email}</span>
                                    </Link>
                                </li>
                                <li>
                                    <Link to={`tel:${SUPPORT.phone}`}
                                          className="flex items-center space-x-2 hover:text-blue-600">
                                        <FaPhone className="text-blue-600"/>
                                        <span>{SUPPORT.phone}</span>
                                    </Link>
                                </li>
                                <li>
                                    <a href={SUPPORT.addressURL} target="_blank" rel="noopener noreferrer"
                                       className="flex items-center space-x-2 hover:text-blue-600">
                                        <FaMapMarkerAlt/>
                                        <span>{SUPPORT.address}</span>
                                    </a>
                                </li>
                                <li>
                                    <a href={DEVELOPER.portfolio} target="_blank" rel="noopener noreferrer"
                                       className="flex items-center space-x-2 hover:text-blue-600">
                                        <FaDev/>
                                        <span>{DEVELOPER.name}</span>
                                    </a>
                                </li>
                            </ul>
                        </div>

                        {/* Quick Links */}
                        <div>
                            <h3 className="text-lg font-semibold mb-3">Quick Links</h3>
                            <ul className="space-y-2 text-sm">
                                {quickLinks.map(({ label, to }) => (
                                    <li key={to}>
                                        <Link to={to} className="hover:text-blue-600"> {label} </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Newsletter */}
                        <div>
                            <h3 className="text-lg font-semibold mb-3">Newsletter</h3>
                            <form className="flex flex-col space-y-3">
                                <input
                                    type="email"
                                    placeholder="Enter email..."
                                    className={`px-4 py-2 rounded-full focus:outline-none focus:ring-2 text-sm ${mode === 'dark' ? 'bg-gray-700 text-white focus:ring-blue-400' : 'bg-white text-gray-700 focus:ring-blue-600'}`}
                                />
                                <button type="submit"
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full font-semibold text-sm transition-colors">
                                    Subscribe
                                </button>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Bottom Row */}
                <div className="mt-8 border-t border-gray-200 dark:border-gray-700 pt-4 text-center text-sm">
                    <p className="text-gray-500 dark:text-gray-400">
                        &copy; {new Date().getFullYear()} All Rights Reserved. {STORE_NAME}.
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
