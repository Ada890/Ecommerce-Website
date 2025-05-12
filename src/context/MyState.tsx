import React, { useState, useEffect } from 'react';
import MyContext from './myContext';
import { Product, MyContextType } from '@/types/type';
import { getAllProducts } from '@services/productService';

const MyState: React.FC<React.PropsWithChildren<{}>> = ({ children }) => {
    const [mode, setMode] = useState<string>(() => {
        return localStorage.getItem('mode') ?? 'light';
    });
    const [products, setProducts] = useState<Product[]>([]);

    const toggleMode = () => {
        setMode(prev => {
            const next = prev === 'light' ? 'dark' : 'light';
            document.body.style.backgroundColor =
                next === 'dark' ? 'rgb(17, 24, 39)' : 'white';

            localStorage.setItem('mode', next);
            const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
            storedUser.mode = next;
            localStorage.setItem('user', JSON.stringify(storedUser));

            return next;
        });
    };

    const loadProducts = async () => {
        try {
            const all = await getAllProducts();
            setProducts(all);
        } catch (err) {
            console.error('Failed to load products', err);
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

    const contextValue: MyContextType = {
        mode,
        toggleMode,
        products,
        loadProducts,
    };

    return (
        <MyContext.Provider value={contextValue}>
            {children}
        </MyContext.Provider>
    );
};

export default MyState;
