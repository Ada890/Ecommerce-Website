import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getAuth, signOut } from 'firebase/auth';
import {
    FaShoppingCart,
    FaUserCircle,
    FaMoon,
    FaSun,
    FaBars,
    FaTimes,
    FaHome,
    FaBoxOpen,
    FaClipboardList,
    FaUserShield,
    FaSignOutAlt, FaUsers,
} from 'react-icons/fa';
import { STORE_NAME } from '../constants/constants.ts';
import logo from '@assets/logo.png';
import MyContext from '@context/myContext';
import { useSelector } from 'react-redux';
import type { RootState } from '@redux/store';
import {SiWish} from "react-icons/si";

const Navbar: React.FC = () => {
    const navigate = useNavigate();
    const raw = localStorage.getItem('user');
    const user = raw
        ? (JSON.parse(raw) as { uid?: string; role?: string; name?: string; email?: string })
        : null;
    const { mode, toggleMode } = useContext(MyContext);
    const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

    const cartCount = useSelector((state: RootState) => state.cart.length);
    const toggleSidebar = () => setIsSidebarOpen(prev => !prev);

    const handleLogout = async () => {
        await signOut(getAuth());
        localStorage.removeItem('user');
        navigate('/login');
    };

    const navbarColor =
        mode === 'light'
            ? 'oklch(0.359 0.144 278.697)'
            : 'oklch(0.2 0.1 278.697)';

    return (
        <nav
            className="fixed top-0 w-full z-50 shadow rounded-lg overflow-hidden"
            style={{ backgroundColor: navbarColor }}
        >
            <div className="container mx-auto px-4 py-3 flex items-center justify-between">
                {/* Mobile Hamburger */}
                <button onClick={toggleSidebar} className="md:hidden text-white text-2xl">
                    <FaBars />
                </button>

                {/* Logo */}
                <Link to="/" className="flex items-center text-white text-lg font-bold">
                    <img src={logo} alt="Logo" className="h-8 w-8 mr-2" />
                    {STORE_NAME}
                </Link>

                {/* Mobile Right Icons */}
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
                        {cartCount > 0 && (
                            <span className="absolute -top-1 -right-2 bg-red-500 text-white rounded-full text-xs w-5 h-5 flex items-center justify-center">
                {cartCount}
              </span>
                        )}
                    </Link>
                </div>

                {/* Desktop Navigation */}
                <div className="hidden md:flex items-center space-x-4">
                    <Link to="/allproducts" className="flex items-center text-white hover:text-blue-300">
                        <FaBoxOpen className="mr-1" /> All Products
                    </Link>
                    <Link to="/orders" className="flex items-center text-white hover:text-blue-300">
                        <FaClipboardList className="mr-1" /> Orders
                    </Link>
                    {user?.role === 'admin' && (
                        <Link to="/dashboard" className="flex items-center text-white hover:text-blue-300">
                            <FaUserShield className="mr-1" /> Admin
                        </Link>
                    )}
                    {user && (
                        <Link to="/wishlist" className="flex items-center text-white hover:text-blue-300">
                            <SiWish className="mr-1" /> Wishlist
                        </Link>
                    )}
                    {user ? (
                        <button onClick={handleLogout} className="flex items-center text-white hover:text-blue-300">
                            <FaSignOutAlt className="mr-1" /> Logout
                        </button>
                    ) : (
                        <Link to="/login" className="flex items-center text-white hover:text-blue-300">
                            <FaUserCircle className="mr-1" /> Login
                        </Link>
                    )}
                    <button
                        onClick={toggleMode}
                        className="w-10 h-10 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: mode === 'light' ? '#f0f0f0' : '#4a5568' }}
                    >
                        {mode === 'light' ? <FaMoon className="text-gray-800" /> : <FaSun className="text-yellow-400" />}
                    </button>
                    <Link to="/cart" className="relative text-white">
                        <FaShoppingCart className="text-2xl" />
                        {cartCount > 0 && (
                            <span className="absolute -top-1 -right-2 bg-red-500 text-white rounded-full text-xs w-5 h-5 flex items-center justify-center">
                {cartCount}
              </span>
                        )}
                    </Link>
                </div>
            </div>

            {/* Mobile Sidebar */}
            <div
                className={`fixed inset-0 z-50 transition-opacity duration-300 ${
                    isSidebarOpen
                        ? 'opacity-100 pointer-events-auto backdrop-blur-md bg-white/20'
                        : 'opacity-0 pointer-events-none'
                }`}
                onClick={toggleSidebar}
            >
                <div
                    className={`fixed left-0 top-0 h-full w-64 bg-gray-900 text-white p-5 shadow-lg transform transition-transform duration-300 delay-150 ${
                        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
                    onClick={e => e.stopPropagation()}
                >
                    <button className="absolute top-4 right-4 text-white text-2xl" onClick={toggleSidebar}>
                        <FaTimes/>
                    </button>
                    <div className="flex flex-col items-center mt-8">
                        <FaUserCircle className="text-4xl mb-2"/>
                        <h2 className="text-xl font-semibold">{user?.name ?? 'Guest'}</h2>
                        <p className="text-sm text-gray-400">{user?.email ?? ''}</p>
                    </div>
                    <hr className="my-4 border-gray-700"/>
                    <div className="flex flex-col space-y-3">
                        <Link to="/" className="flex items-center space-x-3 px-3 py-2 hover:bg-gray-700 rounded">
                            <FaHome className="text-lg"/>
                            <span>Home</span>
                        </Link>
                        <Link to="/allproducts"
                              className="flex items-center space-x-3 px-3 py-2 hover:bg-gray-700 rounded">
                            <FaBoxOpen className="text-lg"/>
                            <span>All Products</span>
                        </Link>
                        <Link to="/orders" className="flex items-center space-x-3 px-3 py-2 hover:bg-gray-700 rounded">
                            <FaClipboardList className="text-lg"/>
                            <span>Orders</span>
                        </Link>
                        {user?.role === 'admin' && (
                            <Link to="/dashboard"
                                  className="flex items-center space-x-3 px-3 py-2 hover:bg-gray-700 rounded">
                                <FaUserShield className="text-lg"/>
                                <span>Admin</span>
                            </Link>
                        )}
                        {user && (
                            <Link
                                to="/wishlist"
                                className="flex items-center space-x-3 px-3 py-2 hover:bg-gray-700 rounded"
                                onClick={toggleSidebar}
                            >
                                <SiWish className="text-lg"/>
                                <span>Wishlist</span>
                            </Link>
                        )}
                        <Link to="/about-us"
                              className="flex items-center space-x-3 px-3 py-2 hover:bg-gray-700 rounded">
                            <FaUsers className="text-lg"/>
                            <span>About Us</span>
                        </Link>
                        {user ? (
                            <button
                                onClick={handleLogout}
                                className="flex items-center space-x-3 px-3 py-2 hover:bg-gray-700 rounded text-left w-full"
                            >
                                <FaSignOutAlt className="text-lg"/>
                                <span>Logout</span>
                            </button>
                        ) : (
                            <Link
                                to="/login"
                                className="flex items-center space-x-3 px-3 py-2 hover:bg-gray-700 rounded"
                                onClick={toggleSidebar}
                            >
                                <FaUserCircle className="text-lg"/>
                                <span>Login</span>
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
