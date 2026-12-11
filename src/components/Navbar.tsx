import React, { useEffect, useRef, useState, useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import type { IconType } from 'react-icons';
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
    FaSignOutAlt,
    FaUsers,
} from 'react-icons/fa';
import { STORE_NAME } from '@constants/constants';
import logo from '@assets/logo.png';
import MyContext from '@context/myContext';
import { SiWish } from 'react-icons/si';
import { cn } from '@/utility/cn';
import { useAuth } from '@/context/AuthContext';
import { getStoredUser } from '@/utility/getStoredUser';
import { useCartCount } from '@/hooks/useCartCount';
import { withThemeReveal } from '@/utility/viewTransition';

/**
 * Compact desktop link. Labels collapse to icons between `lg` and `xl` so the
 * bar never wraps; the accessible name stays on the link itself.
 */
const navLinkClass =
    'flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium text-khadi-100/90 transition-colors hover:bg-white/10 hover:text-white xl:px-3';

const sidebarLinkClass =
    'flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-khadi-100 transition-colors hover:bg-white/10';

function getAvatarInitials(user: { name?: string | null; email?: string | null }): string {
    const source = user.name?.trim() || user.email?.trim() || '';
    const initials = source
        .split(/[\s@._-]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part.charAt(0).toUpperCase())
        .join('');
    return initials || '?';
}

const ThemeToggle: React.FC<{
    dark: boolean;
    onToggle: (event: React.MouseEvent<HTMLButtonElement>) => void;
    className?: string;
}> = ({ dark, onToggle, className }) => (
    <button
        type="button"
        onClick={onToggle}
        aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        aria-pressed={dark}
        title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        className={cn(
            'relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-khadi-100 transition-colors hover:bg-white/20',
            className,
        )}
    >
        <FaMoon
            aria-hidden
            className={cn(
                'absolute text-[0.95rem] transition-all duration-300 motion-reduce:transition-none',
                dark ? '-rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100',
            )}
        />
        <FaSun
            aria-hidden
            className={cn(
                'absolute text-[0.95rem] text-sindoor-300 transition-all duration-300 motion-reduce:transition-none',
                dark ? 'rotate-0 scale-100 opacity-100' : 'rotate-90 scale-0 opacity-0',
            )}
        />
    </button>
);

const Navbar: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user: authUser, logout } = useAuth();
    const user = authUser ?? getStoredUser();
    const { mode, toggleMode } = useContext(MyContext);
    const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
    const [isAccountOpen, setIsAccountOpen] = useState<boolean>(false);
    const accountRef = useRef<HTMLDivElement | null>(null);
    const accountButtonRef = useRef<HTMLButtonElement | null>(null);

    const cartCount = useCartCount();
    const dark = mode === 'dark';
    const toggleSidebar = () => setIsSidebarOpen(prev => !prev);

    const handleThemeToggle = (event: React.MouseEvent<HTMLButtonElement>) => {
        const rect = event.currentTarget.getBoundingClientRect();
        withThemeReveal(toggleMode, {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
        });
    };

    const handleLogout = async () => {
        await logout();
        setIsSidebarOpen(false);
        setIsAccountOpen(false);
        void navigate('/login');
    };

    // Close the account popover after navigation.
    const [previousPath, setPreviousPath] = useState(location.pathname);
    if (previousPath !== location.pathname) {
        setPreviousPath(location.pathname);
        setIsAccountOpen(false);
    }

    // Dismiss the popover on outside click or Escape (returning focus).
    useEffect(() => {
        if (!isAccountOpen) return undefined;

        const handlePointerDown = (event: PointerEvent) => {
            if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
                setIsAccountOpen(false);
            }
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setIsAccountOpen(false);
                accountButtonRef.current?.focus();
            }
        };

        document.addEventListener('pointerdown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('pointerdown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isAccountOpen]);

    const desktopLinks: Array<{ to: string; label: string; icon: IconType }> = [
        { to: '/allproducts', label: 'All Products', icon: FaBoxOpen },
        { to: '/orders', label: 'Orders', icon: FaClipboardList },
        ...(user?.role === 'admin'
            ? [{ to: '/dashboard', label: 'Admin', icon: FaUserShield }]
            : []),
        ...(user ? [{ to: '/wishlist', label: 'Wishlist', icon: SiWish }] : []),
        { to: '/about-us', label: 'About', icon: FaUsers },
    ];

    return (
        <nav className="fixed top-0 z-50 h-16 w-full border-b border-indigo-dye-900/40 bg-gradient-to-r from-charcoal-950 via-indigo-dye-950 to-charcoal-950 shadow-lg">
            {/* Same max-width and gutters as the page containers, so the logo
                lines up with the content below it at every breakpoint. */}
            <div className="mx-auto flex h-full w-full max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
                <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
                    <button
                        type="button"
                        onClick={toggleSidebar}
                        aria-label="Open menu"
                        aria-expanded={isSidebarOpen}
                        aria-controls="mobile-navigation"
                        className="-ml-1 shrink-0 rounded-lg p-2 text-white transition-colors hover:bg-white/10 lg:hidden"
                    >
                        <FaBars />
                    </button>

                    <Link to="/" className="group flex min-w-0 items-center gap-2.5">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-khadi-100 shadow-md ring-2 ring-sindoor-500/60 transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none">
                            <img
                                src={logo}
                                alt=""
                                width={40}
                                height={40}
                                className="h-full w-full object-cover"
                            />
                        </span>
                        <span className="truncate font-display text-base font-semibold tracking-wide text-white sm:text-lg">
                            {STORE_NAME}
                        </span>
                    </Link>
                </div>

                {/* Tablet / mobile actions */}
                <div className="flex shrink-0 items-center gap-1 lg:hidden">
                    <ThemeToggle dark={dark} onToggle={handleThemeToggle} />
                    <CartLink cartCount={cartCount} />
                </div>

                {/* Desktop navigation */}
                <div className="hidden shrink-0 items-center gap-0.5 lg:flex">
                    {desktopLinks.map(({ to, label, icon: Icon }) => (
                        <Link
                            key={to}
                            to={to}
                            className={navLinkClass}
                            aria-label={label}
                            title={label}
                        >
                            <Icon className="shrink-0 text-base" aria-hidden />
                            <span className="hidden xl:inline">{label}</span>
                        </Link>
                    ))}

                    {!user && (
                        <Link
                            to="/login"
                            className="ml-1 flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-sindoor-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-sindoor-700 active:scale-[0.98] xl:px-4"
                        >
                            <FaUserCircle aria-hidden />
                            <span>Login</span>
                        </Link>
                    )}

                    <ThemeToggle dark={dark} onToggle={handleThemeToggle} className="ml-1" />
                    <CartLink cartCount={cartCount} className="ml-1" />

                    {user && (
                        <div ref={accountRef} className="relative ml-1 shrink-0">
                            <button
                                ref={accountButtonRef}
                                type="button"
                                onClick={() => setIsAccountOpen(open => !open)}
                                aria-haspopup="dialog"
                                aria-expanded={isAccountOpen}
                                aria-controls="account-popover"
                                aria-label="Account menu"
                                title={user.name ?? user.email ?? 'Account'}
                                className="flex h-9 w-9 items-center justify-center rounded-full bg-sindoor-600 text-sm font-bold text-white shadow-sm ring-2 ring-white/25 transition-all hover:bg-sindoor-500 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                            >
                                {getAvatarInitials(user)}
                            </button>

                            {isAccountOpen && (
                                <div
                                    id="account-popover"
                                    role="group"
                                    aria-label="Account" 
                                    className="absolute right-0 top-full z-50 mt-2 w-64 origin-top-right animate-fade-up rounded-card border border-line bg-surface-raised p-3 text-content-strong shadow-card-hover motion-reduce:animate-none"
                                >
                                    <div className="flex items-center gap-3 border-b border-line px-1 pb-3">
                                        <span
                                            aria-hidden
                                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sindoor-600 text-sm font-bold text-white"
                                        >
                                            {getAvatarInitials(user)}
                                        </span>
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-content-strong">
                                                {user.name ?? 'My account'}
                                            </p>
                                            <p className="truncate text-xs text-content-muted">
                                                {user.email ?? ''}
                                            </p>
                                            {user.role === 'admin' && (
                                                <span className="mt-1 inline-flex rounded-full bg-indigo-dye-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-dye-700 dark:bg-indigo-dye-950/60 dark:text-indigo-dye-300">
                                                    Admin
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => void handleLogout()}
                                        className="mt-2 flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-500 dark:text-red-400 dark:hover:bg-red-950/40"
                                    >
                                        <FaSignOutAlt aria-hidden />
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Mobile sidebar */}
            <div
                className={cn(
                    'fixed inset-0 z-50 transition-opacity duration-300 motion-reduce:transition-none',
                    isSidebarOpen
                        ? 'pointer-events-auto opacity-100'
                        : 'pointer-events-none opacity-0',
                )}
                aria-hidden={!isSidebarOpen}
            >
                <button
                    type="button"
                    tabIndex={isSidebarOpen ? 0 : -1}
                    onClick={toggleSidebar}
                    aria-label="Close menu overlay"
                    className="absolute inset-0 h-full w-full cursor-default bg-black/40 backdrop-blur-md"
                />
                <div
                    id="mobile-navigation"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Navigation menu"
                    className={cn(
                        'fixed left-0 top-0 h-full w-72 max-w-[85vw] overflow-y-auto overscroll-contain bg-charcoal-950 p-5 shadow-2xl transition-transform duration-300 motion-reduce:transition-none',
                        isSidebarOpen ? 'translate-x-0' : '-translate-x-full',
                    )}
                >
                    <button
                        type="button"
                        className="absolute right-4 top-4 rounded-lg p-1.5 text-khadi-200 transition-colors hover:bg-white/10"
                        onClick={toggleSidebar}
                        aria-label="Close menu"
                    >
                        <FaTimes />
                    </button>
                    <div className="mt-8 flex flex-col items-center px-2 text-center">
                        <FaUserCircle className="mb-2 text-4xl text-indigo-dye-300" aria-hidden />
                        <h2 className="max-w-full truncate font-display text-xl font-semibold text-white">
                            {user?.name ?? 'Guest'}
                        </h2>
                        <p className="max-w-full truncate text-sm text-khadi-400">
                            {user?.email ?? ''}
                        </p>
                    </div>
                    <hr className="my-4 border-white/10" />
                    <div className="flex flex-col gap-1">
                        <Link to="/" onClick={toggleSidebar} className={sidebarLinkClass}>
                            <FaHome className="text-lg" aria-hidden />
                            <span>Home</span>
                        </Link>
                        <Link to="/allproducts" onClick={toggleSidebar} className={sidebarLinkClass}>
                            <FaBoxOpen className="text-lg" aria-hidden />
                            <span>All Products</span>
                        </Link>
                        <Link to="/orders" onClick={toggleSidebar} className={sidebarLinkClass}>
                            <FaClipboardList className="text-lg" aria-hidden />
                            <span>Orders</span>
                        </Link>
                        {user?.role === 'admin' && (
                            <Link to="/dashboard" onClick={toggleSidebar} className={sidebarLinkClass}>
                                <FaUserShield className="text-lg" aria-hidden />
                                <span>Admin</span>
                            </Link>
                        )}
                        {user && (
                            <Link to="/wishlist" onClick={toggleSidebar} className={sidebarLinkClass}>
                                <SiWish className="text-lg" aria-hidden />
                                <span>Wishlist</span>
                            </Link>
                        )}
                        <Link to="/about-us" onClick={toggleSidebar} className={sidebarLinkClass}>
                            <FaUsers className="text-lg" aria-hidden />
                            <span>About Us</span>
                        </Link>
                        {user ? (
                            <button
                                type="button"
                                onClick={handleLogout}
                                className={cn(sidebarLinkClass, 'w-full cursor-pointer text-left')}
                            >
                                <FaSignOutAlt className="text-lg" aria-hidden />
                                <span>Logout</span>
                            </button>
                        ) : (
                            <Link
                                to="/login"
                                onClick={toggleSidebar}
                                className="mt-2 flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-sindoor-600 px-4 py-2.5 font-semibold text-white transition-colors hover:bg-sindoor-700"
                            >
                                <FaUserCircle aria-hidden />
                                <span>Login</span>
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

function CartLink({ cartCount, className }: { cartCount: number; className?: string }) {
    return (
        <Link
            to="/cart"
            aria-label={`Cart, ${cartCount} item${cartCount === 1 ? '' : 's'}`}
            title="Cart"
            className={cn(
                'relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10',
                className,
            )}
        >
            <FaShoppingCart className="text-lg" aria-hidden />
            {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-sindoor-600 px-1 text-[0.65rem] font-bold leading-none text-white ring-2 ring-charcoal-950">
                    {cartCount > 99 ? '99+' : cartCount}
                </span>
            )}
        </Link>
    );
}

export default Navbar;