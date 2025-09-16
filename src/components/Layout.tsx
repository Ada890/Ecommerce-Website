import React, { useContext } from 'react';
import Navbar from "./Navbar.tsx";
import Footer from "./Footer";
import MyContext from '@context/myContext';
import { LayoutProps } from "@/types/type.ts";
import { FaWhatsapp } from 'react-icons/fa';
import { DEFAULT_NUMBER, DEFAULT_MESSAGE} from "@constants/index.ts";


const Layout: React.FC<LayoutProps> = ({
                                           children,
                                           showOn = 'always',
                                       }) => {
    const { mode } = useContext(MyContext);

    const envNumber =
        DEFAULT_NUMBER;

    const envMessage =
        DEFAULT_MESSAGE;

    const phone = envNumber.replace(/[^0-9+]/g, '');
    const encodedMsg = encodeURIComponent(envMessage);
    const waLink = `https://wa.me/${phone}?text=${encodedMsg}`;

    const bgClass = mode === 'dark' ? 'bg-gray-900' : 'bg-gray-100';

    // control visibility based on `showOn` prop
    let visibilityClass = '';
    if (showOn === 'mobile') visibilityClass = 'md:hidden';
    if (showOn === 'desktop') visibilityClass = 'hidden md:flex';

    return (
        <div className={`flex flex-col min-h-screen ${bgClass}`}>
            <Navbar/>
            <main className="flex-1 pt-20">
                {children}
            </main>
            <Footer/>

            {/* Floating WhatsApp button - bottom-right */}
            <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp"
                title="Chat on WhatsApp"
                className={`fixed bottom-6 right-6 z-50 items-center justify-center w-14 h-14 rounded-full shadow-lg transform transition hover:scale-105 active:scale-95 ${visibilityClass}`}
                style={{backgroundColor: '#25D366', display: 'flex'}}
            >
                <FaWhatsapp size={26} color="white" aria-hidden/>
            </a>
        </div>
    );
};

export default Layout;
