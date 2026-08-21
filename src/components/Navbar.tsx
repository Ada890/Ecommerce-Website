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
import { cn } from '@/utility/cn';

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

    const navLinkClass = 'flex items-center text-khadi-100/90 transition-colors hover:text-white hover:bg-white/10 rounded-lg px-3 py-2 text-sm font-medium';

    return (
        <nav className="fixed top-0 z-50 w-full border-b border-indigo-dye-900/40 bg-gradient-to-r from-charcoal-950 via-indigo-dye-950 to-charcoal-950 shadow-lg">
            <div className="container mx-auto flex items-center justify-between px-4 py-3">
                {/* Mobile Hamburger */}
                <button
                    onClick={toggleSidebar}
                    aria-label="Open menu"
                    aria-expanded={isSidebarOpen}
                    className="rounded-lg p-2 text-white transition-colors hover:bg-white/10 md:hidden"
                >
                    <FaBars />
                </button>

                {/* Logo */}
                <Link to="/" className="group flex items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-khadi-100 shadow-md ring-2 ring-sindoor-500/60 transition-transform duration-300 group-hover:scale-105">
                        <img src={logo} alt="" width={40} height={40} className="h-full w-full object-cover" />
                    </span>
                    <span className="font-display text-lg font-semibold tracking-wide text-white">
                        {STORE_NAME}
                    </span>
                </Link>

                {/* Mobile Right Icons */}
                <div className="flex items-center gap-1 md:hidden">
                    <button
                        onClick={toggleMode}
                        aria-label={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-khadi-100 transition-colors hover:bg-white/20"
                    >
                        {mode === 'light' ? <FaMoon /> : <FaSun className="text-sindoor-300" />}
                    </button>
                    <CartLink cartCount={cartCount} />
                </div>

                {/* Desktop Navigation */}
                <div className="hidden items-center gap-1 md:flex">
                    <Link to="/allproducts" className={navLinkClass}>
                        <FaBoxOpen className="mr-1.5" /> All Products
                    </Link>
                    <Link to="/orders" className={navLinkClass}>
                        <FaClipboardList className="mr-1.5" /> Orders
                    </Link>
                    {user?.role === 'admin' && (
                        <Link to="/dashboard" className={navLinkClass}>
                            <FaUserShield className="mr-1.5" /> Admin
                        </Link>
                    )}
                    {user && (
                        <Link to="/wishlist" className={navLinkClass}>
                            <SiWish className="mr-1.5" /> Wishlist
                        </Link>
                    )}
                    <Link to="/about-us" className={navLinkClass}>
                        <FaUsers className="mr-1.5" /> About
                    </Link>
                    {user ? (
                        <button onClick={handleLogout} className={cn(navLinkClass, 'cursor-pointer')}>
                            <FaSignOutAlt className="mr-1.5" /> Logout
                        </button>
                    ) : (
                        <Link
                            to="/login"
                            className="ml-1 flex items-center gap-1.5 rounded-xl bg-sindoor-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-sindoor-700 active:scale-[0.98]"
                        >
                            <FaUserCircle /> Login
                        </Link>
                    )}
                    <button
                        onClick={toggleMode}
                        aria-label={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                        className="ml-1 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-khadi-100 transition-colors hover:bg-white/20"
                    >
                        {mode === 'light' ? <FaMoon /> : <FaSun className="text-sindoor-300" />}
                    </button>
                    <div className="ml-1">
                        <CartLink cartCount={cartCount} />
                    </div>
                </div>
            </div>

            {/* Mobile Sidebar */}
            <div
                className={cn(
                    'fixed inset-0 z-50 transition-opacity duration-300',
                    isSidebarOpen
                        ? 'pointer-events-auto opacity-100 backdrop-blur-md bg-black/40'
                        : 'pointer-events-none opacity-0',
                )}
                onClick={toggleSidebar}
                aria-hidden={!isSidebarOpen}
            >
                <div
                    role="dialog"
                    aria-label="Navigation menu"
                    className={cn(
                        'fixed left-0 top-0 h-full w-72 transform bg-charcoal-950 p-5 shadow-2xl transition-transform duration-300',
                        isSidebarOpen ? 'translate-x-0' : '-translate-x-full',
                    )}
                    onClick={e => e.stopPropagation()}
                >
                    <button
                        className="absolute right-4 top-4 rounded-lg p-1.5 text-khadi-200 transition-colors hover:bg-white/10"
                        onClick={toggleSidebar}
                        aria-label="Close menu"
                    >
                        <FaTimes/>
                    </button>
                    <div className="mt-8 flex flex-col items-center">
                        <FaUserCircle className="mb-2 text-4xl text-indigo-dye-300"/>
                        <h2 className="font-display text-xl font-semibold text-white">{user?.name ?? 'Guest'}</h2>
                        <p className="text-sm text-khadi-400">{user?.email ?? ''}</p>
                    </div>
                    <hr className="my-4 border-white/10"/>
                    <div className="flex flex-col gap-1">
                        <Link to="/" onClick={toggleSidebar} className="flex items-center space-x-3 rounded-lg px-3 py-2.5 text-khadi-100 transition-colors hover:bg-white/10">
                            <FaHome className="text-lg"/><span>Home</span>
                        </Link>
                        <Link to="/allproducts" onClick={toggleSidebar} className="flex items-center space-x-3 rounded-lg px-3 py-2.5 text-khadi-100 transition-colors hover:bg-white/10">
                            <FaBoxOpen className="text-lg"/><span>All Products</span>
                        </Link>
                        <Link to="/orders" onClick={toggleSidebar} className="flex items-center space-x-3 rounded-lg px-3 py-2.5 text-khadi-100 transition-colors hover:bg-white/10">
                            <FaClipboardList className="text-lg"/><span>Orders</span>
                        </Link>
                        {user?.role === 'admin' && (
                            <Link to="/dashboard" onClick={toggleSidebar} className="flex items-center space-x-3 rounded-lg px-3 py-2.5 text-khadi-100 transition-colors hover:bg-white/10">
                                <FaUserShield className="text-lg"/><span>Admin</span>
                            </Link>
                        )}
                        {user && (
                            <Link to="/wishlist" onClick={toggleSidebar} className="flex items-center space-x-3 rounded-lg px-3 py-2.5 text-khadi-100 transition-colors hover:bg-white/10">
                                <SiWish className="text-lg"/><span>Wishlist</span>
                            </Link>
                        )}
                        <Link to="/about-us" onClick={toggleSidebar} className="flex items-center space-x-3 rounded-lg px-3 py-2.5 text-khadi-100 transition-colors hover:bg-white/10">
                            <FaUsers className="text-lg"/><span>About Us</span>
                        </Link>
                        {user ? (
                            <button onClick={handleLogout} className="flex w-full cursor-pointer items-center space-x-3 rounded-lg px-3 py-2.5 text-left text-khadi-100 transition-colors hover:bg-white/10">
                                <FaSignOutAlt className="text-lg"/><span>Logout</span>
                            </button>
                        ) : (
                            <Link to="/login" onClick={toggleSidebar} className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-sindoor-600 px-4 py-2.5 font-semibold text-white transition-colors hover:bg-sindoor-700">
                                <FaUserCircle/><span>Login</span>
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

function CartLink({ cartCount }: { cartCount: number }) {
    return (
        <Link to="/cart" aria-label={`Cart, ${cartCount} item${cartCount === 1 ? '' : 's'}`} className="relative ml-1 block rounded-full p-2 text-white transition-colors hover:bg-white/10">
            <FaShoppingCart className="text-xl" />
            {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-sindoor-600 px-1 text-xs font-bold text-white ring-2 ring-charcoal-950">
                    {cartCount > 99 ? '99+' : cartCount}
                </span>
            )}
        </Link>
    );
}

export default Navbar;
