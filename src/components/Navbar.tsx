import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { FaShoppingCart, FaUserCircle, FaMoon, FaSun, FaBars, FaTimes } from 'react-icons/fa';
import { STORE_NAME } from '../constants';
import logo from '../assets/logo.png';
import MyContext from '../context/myContext';

const Navbar: React.FC = () => {
    const { mode, toggleMode } = useContext(MyContext);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const toggleSidebar = () => {
        setIsSidebarOpen((prev) => !prev);
    };

    const deepBlue = 'oklch(0.359 0.144 278.697)';

    return (
        <nav className="shadow rounded-lg overflow-hidden" style={{ backgroundColor: deepBlue }}>
            <div className="container mx-auto px-4 py-3 flex items-center justify-between">
                {/* Mobile: Hamburger Icon */}
                <button onClick={toggleSidebar} className="md:hidden text-white text-2xl">
                    <FaBars />
                </button>

                {/* Logo and Store Name */}
                <Link to="/" className="flex items-center text-white text-lg font-bold">
                    <img src={logo} alt="Logo" className="h-8 w-8 mr-2" />
                    {STORE_NAME}
                </Link>

                {/* Mobile: Right Icons */}
                <div className="md:hidden flex items-center space-x-4">
                    <button
                        onClick={toggleMode}
                        className="w-10 h-10 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: mode === 'light' ? '#f0f0f0' : '#4a5568' }}
                    >
                        {mode === 'light' ? <FaMoon className="text-gray-800" /> : <FaSun className="text-yellow-400" />}
                    </button>
                    <Link to="/cart" className="relative text-white">
                        <FaShoppingCart className="text-2xl" />
                        <span className="absolute -top-1 -right-2 bg-red-500 text-white rounded-full text-xs w-5 h-5 flex items-center justify-center">3</span>
                    </Link>
                </div>

                {/* Desktop Navigation */}
                <div className="hidden md:flex items-center space-x-4">
                    <Link to="/allproducts" className="text-white hover:text-blue-300">All Products</Link>
                    <Link to="/orders" className="text-white hover:text-blue-300">Orders</Link>
                    <Link to="/admin" className="text-white hover:text-blue-300">Admin</Link>
                    <Link to="/logout" className="text-white hover:text-blue-300">Logout</Link>
                    <FaUserCircle className="text-2xl text-white" />
                    <button
                        onClick={toggleMode}
                        className="w-10 h-10 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: mode === 'light' ? '#f0f0f0' : '#4a5568' }}
                    >
                        {mode === 'light' ? <FaMoon className="text-gray-800" /> : <FaSun className="text-yellow-400" />}
                    </button>
                    <Link to="/cart" className="relative text-white">
                        <FaShoppingCart className="text-2xl" />
                        <span className="absolute -top-1 -right-2 bg-red-500 text-white rounded-full text-xs w-5 h-5 flex items-center justify-center">3</span>
                    </Link>
                </div>
            </div>

            {/* Mobile Sidebar */}
            {isSidebarOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-50" onClick={toggleSidebar}>
                    <div className="fixed left-0 top-0 h-full w-64 bg-gray-900 text-white p-5 shadow-lg">
                        <button className="absolute top-4 right-4 text-white text-2xl" onClick={toggleSidebar}>
                            <FaTimes />
                        </button>
                        <div className="flex flex-col items-center mt-8">
                            <FaUserCircle className="text-4xl mb-4" />
                            <Link to="/allproducts" className="w-full text-center py-2 hover:bg-gray-700">All Products</Link>
                            <Link to="/orders" className="w-full text-center py-2 hover:bg-gray-700">Orders</Link>
                            <Link to="/admin" className="w-full text-center py-2 hover:bg-gray-700">Admin</Link>
                            <Link to="/logout" className="w-full text-center py-2 hover:bg-gray-700">Logout</Link>
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
