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
            const existing = state.find(item => item.product.id === product.id);
            if (existing) {
                existing.quantity += quantity;
            } else {
                state.push({ product, quantity });
            }
        },
        incrementQuantity: (state, action: PayloadAction<{ productId: string }>) => {
            const item = state.find(i => i.product.id === action.payload.productId);
            if (item) item.quantity += 1;
        },
        decrementQuantity: (state, action: PayloadAction<{ productId: string }>) => {
            const item = state.find(i => i.product.id === action.payload.productId);
            if (item) {
                if (item.quantity > 1) {
                    item.quantity -= 1;
                } else {
                    return state.filter(i => i.product.id !== action.payload.productId);
                }
            }
        },
        removeFromCart: (state, action: PayloadAction<{ productId: string }>) => {
            return state.filter(item => item.product.id !== action.payload.productId);
        }
    },
});

export const { addToCart, removeFromCart, incrementQuantity, decrementQuantity } = cartSlice.actions;
export default cartSlice.reducer;