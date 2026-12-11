import React from 'react';
import Navbar from "./Navbar.tsx";
import Footer from "./Footer";
import { type LayoutProps } from "@/types/type.ts";
import { FaWhatsapp } from 'react-icons/fa';
import { DEFAULT_NUMBER, DEFAULT_MESSAGE} from "@constants/index.ts";
import { cn } from '@/utility/cn';

const Layout: React.FC<LayoutProps> = ({
                                           children,
                                           showOn = 'always',
                                       }) => {
    const envNumber =
        DEFAULT_NUMBER;

    const envMessage =
        DEFAULT_MESSAGE;

    const phone = envNumber.replace(/[^0-9+]/g, '');
    const encodedMsg = encodeURIComponent(envMessage);
    const waLink = `https://wa.me/${phone}?text=${encodedMsg}`;

    // control visibility based on `showOn` prop
    let visibilityClass = '';
    if (showOn === 'mobile') visibilityClass = 'md:hidden';
    if (showOn === 'desktop') visibilityClass = 'hidden md:flex';

    return (
        <div className="flex min-h-screen flex-col bg-surface text-content">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-white focus:shadow-lg"
            >
                Skip to main content
            </a>
            <Navbar/>
            <main id="main-content" tabIndex={-1} className="flex-1 pt-16">
                {children}
            </main>
            <Footer/>

            {/* Floating WhatsApp button - bottom-right */}
            <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with us on WhatsApp"
                title="Chat on WhatsApp"
                className={cn(
                    'fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95',
                    visibilityClass,
                )}
                style={{backgroundColor: '#25D366'}}
            >
                <FaWhatsapp size={26} color="white" aria-hidden/>
            </a>
        </div>
    );
};

export default Layout;
