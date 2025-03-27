import React, { ReactNode } from 'react';
import Navbar from "./Navbar.tsx";
import Footer from "./Footer";

interface LayoutProps {
    children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    return (
        <div>
            <Navbar />
            <div className="content mt-20">
                {children}
            </div>
            <Footer />
        </div>
    );
};

export default Layout;
