import { useContext, useMemo } from 'react';
import { useSelector } from 'react-redux';
import MyContext from '@context/myContext';
import type { RootState } from '@redux/store';

/**
 * Cart badge count = sum of quantities for lines whose product still exists.
 * While the catalog is loading we can't verify IDs, so show the raw total.
 */
export function useCartCount(): number {
    const cart = useSelector((state: RootState) => state.cart);
    const { products, productsLoading } = useContext(MyContext);

    return useMemo(() => {
        if (productsLoading) {
            return cart.reduce((total, item) => total + item.quantity, 0);
        }

        const availableIds = new Set(products.map(product => product.id));
        return cart.reduce((total, item) => {
            if (!availableIds.has(item.productId)) return total;
            return total + item.quantity;
        }, 0);
    }, [cart, products, productsLoading]);
}