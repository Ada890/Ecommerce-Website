import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CartItem } from '../types/type';

type CartState = CartItem[];
const initialState: CartState = [];

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        addToCart: (state, action: PayloadAction<CartItem>) => {
            const { product, quantity } = action.payload;
            const existingItem = state.find(item => item.product.id === product.id);
            if (existingItem) {
                existingItem.quantity += quantity;
            } else {
                state.push(action.payload);
            }
        },
        removeFromCart: (state, action: PayloadAction<{ productId: number }>) => {
            return state.filter(item => item.product.id !== action.payload.productId);
        },
    },
});

export const { addToCart, removeFromCart } = cartSlice.actions;
export default cartSlice.reducer;
