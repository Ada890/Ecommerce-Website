import React, { startTransition, useEffect, useState } from 'react';
import MyContext from './myContext';
import { type MyContextType, type Product, type ThemeMode } from '@/types/type';
import { getAllProducts } from '@services/productService';

const MyState: React.FC<React.PropsWithChildren> = ({ children }) => {
    const [mode, setMode] = useState<ThemeMode>(() => {
        return (localStorage.getItem('mode') as ThemeMode) ?? 'light';
    });
    const [products, setProducts] = useState<Product[]>([]);
    const [productsLoading, setProductsLoading] = useState(true);
    const [productsError, setProductsError] = useState<string | null>(null);

    const toggleMode = () => {
        setMode(prev => {
            const next = prev === 'light' ? 'dark' : 'light';
            localStorage.setItem('mode', next);
            return next;
        });
    };

    const loadProducts = async () => {
        setProductsLoading(true);
        setProductsError(null);

        try {
            const all = await getAllProducts();
            startTransition(() => {
                setProducts(all);
            });
        } catch (err) {
            console.error('Failed to load products', err);
            setProductsError('Could not load products right now.');
        } finally {
            setProductsLoading(false);
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

    useEffect(() => {
        const root = document.documentElement;
        root.classList.toggle('dark', mode === 'dark');
        root.dataset.theme = mode;
    }, [mode]);

    const contextValue: MyContextType = {
        mode,
        toggleMode,
        products,
        productsLoading,
        productsError,
        loadProducts,
    };

    return (
        <MyContext.Provider value={contextValue}>
            {children}
        </MyContext.Provider>
    );
};

export default MyState;
