import React, { ReactNode, useContext } from 'react';
import Navbar from "./Navbar.tsx";
import Footer from "./Footer";
import MyContext from '@context/myContext';

interface LayoutProps {
    children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    const { mode } = useContext(MyContext);

    // Determine background based on current theme
    const bgClass = mode === 'dark' ? 'bg-gray-900' : 'bg-gray-100';

    return (
        <div className={`flex flex-col min-h-screen ${bgClass}`}>  {/* Apply theme background */}
            <Navbar />
            {/* Use padding instead of margin so background covers the gap */}
            <main className="flex-1 pt-20">
                {children}
            </main>
            <Footer />
        </div>
    );
};

export default Layout;
