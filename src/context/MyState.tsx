import React, { startTransition, useCallback, useEffect, useMemo, useState } from 'react';
import MyContext from './myContext';
import type { MyContextType, Product, ThemeMode } from '@/types/type';
import { getAllProducts } from '@services/productService';

const MyState: React.FC<React.PropsWithChildren> = ({ children }) => {
    const [mode, setMode] = useState<ThemeMode>(() => {
        return localStorage.getItem('mode') === 'dark' ? 'dark' : 'light';
    });
    const [products, setProducts] = useState<Product[]>([]);
    const [productsLoading, setProductsLoading] = useState(true);
    const [productsError, setProductsError] = useState<string | null>(null);

    const toggleMode = useCallback(() => {
        setMode(prev => {
            const next = prev === 'light' ? 'dark' : 'light';
            localStorage.setItem('mode', next);
            // Apply the class before React commits so a view-transition snapshot
            // captures the new theme rather than the previous one.
            const root = document.documentElement;
            root.classList.toggle('dark', next === 'dark');
            root.dataset.theme = next;
            return next;
        });
    }, []);

    const loadProducts = useCallback(async () => {
        setProductsLoading(true);
        setProductsError(null);

        try {
            const all = await getAllProducts();
            startTransition(() => {
                setProducts(all);
            });
        } catch {
            setProductsError('Could not load products right now.');
        } finally {
            setProductsLoading(false);
        }
    }, []);

    useEffect(() => {
        let cancelled = false;
        getAllProducts()
            .then(all => {
                if (cancelled) return;
                startTransition(() => {
                    setProducts(all);
                });
            })
            .catch(() => {
                if (!cancelled) {
                    setProductsError('Could not load products right now.');
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setProductsLoading(false);
                }
            });
        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        const root = document.documentElement;
        root.classList.toggle('dark', mode === 'dark');
        root.dataset.theme = mode;
    }, [mode]);

    const contextValue = useMemo<MyContextType>(
        () => ({
            mode,
            toggleMode,
            products,
            productsLoading,
            productsError,
            loadProducts,
        }),
        [loadProducts, mode, products, productsError, productsLoading, toggleMode],
    );

    return <MyContext.Provider value={contextValue}>{children}</MyContext.Provider>;
};

export default MyState;