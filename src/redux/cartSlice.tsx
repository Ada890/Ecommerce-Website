import { createSlice, type PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { doc, runTransaction, type DocumentSnapshot } from 'firebase/firestore';
import { fireDB } from '@/firebase/FirebaseConfig';
import type { CartEntry } from '@/types/type';
import { getUid } from '@utility/getUID';
import { toCartEntries } from '@utility/cart';

export type CartState = CartEntry[];
const initialState: CartState = [];

function matchesEntry(a: CartEntry, b: { productId: string; size?: string; type?: string }) {
    return a.productId === b.productId && a.size === b.size && a.type === b.type;
}

function readServerCart(snap: DocumentSnapshot): CartState {
    if (!snap.exists()) return [];
    const data: unknown = snap.data();
    if (!data || typeof data !== 'object') return [];
    return toCartEntries((data as Record<string, unknown>).cart);
}

export const addToCartAsync = createAsyncThunk<
    CartEntry,
    { productId: string; quantity: number; size?: string; type?: string },
    { rejectValue: string }
>('cart/addToCartAsync', async ({ productId, quantity, size, type }, { dispatch, rejectWithValue }) => {
    let uid: string;
    try {
        uid = getUid();
    } catch (err) {
        return rejectWithValue(err instanceof Error ? err.message : 'Please log in to continue');
    }
    const userRef = doc(fireDB, 'users', uid);

    try {
        await runTransaction(fireDB, async tx => {
            const snap = await tx.get(userRef);
            const serverCart = readServerCart(snap);

            const idx = serverCart.findIndex(item => matchesEntry(item, { productId, size, type }));
            const updated: CartState =
                idx >= 0
                    ? serverCart.map((item, i) =>
                          i === idx ? { ...item, quantity: item.quantity + quantity } : item,
                      )
                    : [...serverCart, { productId, quantity, size, type }];

            const cleanedCart = updated.map(entry =>
                Object.fromEntries(Object.entries(entry).filter(([, v]) => v !== undefined)),
            );

            tx.set(userRef, { cart: cleanedCart }, { merge: true });
        });

        dispatch(cartSlice.actions.addOrUpdate({ productId, quantity, size, type }));
        return { productId, quantity, size, type };
    } catch {
        return rejectWithValue('Failed to add to cart');
    }
});

export const incrementQuantityAsync = createAsyncThunk<
    { productId: string; size?: string; type?: string },
    { productId: string; size?: string; type?: string },
    { rejectValue: string }
>('cart/incrementQuantityAsync', async ({ productId, size, type }, { dispatch, rejectWithValue }) => {
    let uid: string;
    try {
        uid = getUid();
    } catch (err) {
        return rejectWithValue(err instanceof Error ? err.message : 'Please log in to continue');
    }
    const userRef = doc(fireDB, 'users', uid);

    try {
        await runTransaction(fireDB, async tx => {
            const snap = await tx.get(userRef);
            const serverCart = readServerCart(snap);

            const updated = serverCart.map(item =>
                matchesEntry(item, { productId, size, type })
                    ? { ...item, quantity: item.quantity + 1 }
                    : item,
            );
            tx.set(userRef, { cart: updated }, { merge: true });
        });

        dispatch(cartSlice.actions.increment({ productId, size, type }));
        return { productId, size, type };
    } catch {
        return rejectWithValue('Failed to increment');
    }
});

export const decrementQuantityAsync = createAsyncThunk<
    { productId: string; size?: string; type?: string },
    { productId: string; size?: string; type?: string },
    { rejectValue: string }
>('cart/decrementQuantityAsync', async ({ productId, size, type }, { dispatch, rejectWithValue }) => {
    let uid: string;
    try {
        uid = getUid();
    } catch (err) {
        return rejectWithValue(err instanceof Error ? err.message : 'Please log in to continue');
    }
    const userRef = doc(fireDB, 'users', uid);

    try {
        await runTransaction(fireDB, async tx => {
            const snap = await tx.get(userRef);
            const serverCart = readServerCart(snap);
            const entry = serverCart.find(item => matchesEntry(item, { productId, size, type }));

            let updated: CartState;
            if (!entry) {
                updated = serverCart;
            } else if (entry.quantity > 1) {
                updated = serverCart.map(item =>
                    matchesEntry(item, { productId, size, type })
                        ? { ...item, quantity: item.quantity - 1 }
                        : item,
                );
            } else {
                updated = serverCart.filter(item => !matchesEntry(item, { productId, size, type }));
            }

            tx.set(userRef, { cart: updated }, { merge: true });
        });

        dispatch(cartSlice.actions.decrement({ productId, size, type }));
        return { productId, size, type };
    } catch {
        return rejectWithValue('Failed to decrement');
    }
});

export const removeFromCartAsync = createAsyncThunk<
    { productId: string; size?: string; type?: string },
    { productId: string; size?: string; type?: string },
    { rejectValue: string }
>('cart/removeFromCartAsync', async ({ productId, size, type }, { dispatch, rejectWithValue }) => {
    let uid: string;
    try {
        uid = getUid();
    } catch (err) {
        return rejectWithValue(err instanceof Error ? err.message : 'Please log in to continue');
    }
    const userRef = doc(fireDB, 'users', uid);

    try {
        await runTransaction(fireDB, async tx => {
            const snap = await tx.get(userRef);
            const serverCart = readServerCart(snap);
            const updated = serverCart.filter(item => !matchesEntry(item, { productId, size, type }));

            tx.set(userRef, { cart: updated }, { merge: true });
        });

        dispatch(cartSlice.actions.remove({ productId, size, type }));
        return { productId, size, type };
    } catch {
        return rejectWithValue('Failed to remove');
    }
});

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        setCart(_state, action: PayloadAction<CartState>) {
            return action.payload;
        },
        addOrUpdate: (state, action: PayloadAction<CartEntry>) => {
            const { productId, quantity, size, type } = action.payload;
            const existing = state.find(item => matchesEntry(item, { productId, size, type }));
            if (existing) {
                existing.quantity += quantity;
            } else {
                state.push({ productId, quantity, size, type });
            }
        },
        increment: (
            state,
            action: PayloadAction<{ productId: string; size?: string; type?: string }>,
        ) => {
            const { productId, size, type } = action.payload;
            const found = state.find(item => matchesEntry(item, { productId, size, type }));
            if (found) found.quantity += 1;
        },
        decrement: (
            state,
            action: PayloadAction<{ productId: string; size?: string; type?: string }>,
        ) => {
            const { productId, size, type } = action.payload;
            const idx = state.findIndex(item => matchesEntry(item, { productId, size, type }));
            if (idx === -1) return;
            if (state[idx].quantity > 1) {
                state[idx].quantity -= 1;
            } else {
                state.splice(idx, 1);
            }
        },
        remove: (
            state,
            action: PayloadAction<{ productId: string; size?: string; type?: string }>,
        ) => {
            const { productId, size, type } = action.payload;
            return state.filter(item => !matchesEntry(item, { productId, size, type }));
        },
    },
});

export const { setCart } = cartSlice.actions;
const cartReducer = cartSlice.reducer;
export default cartReducer;