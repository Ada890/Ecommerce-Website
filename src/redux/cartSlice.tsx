import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { doc, runTransaction } from 'firebase/firestore';
import { fireDB } from '@/firebase/FirebaseConfig';

export interface CartEntry {
    productId: string;
    quantity: number;
}
export type CartState = CartEntry[];

const initialState: CartState = [];

/** Helper to read uid from localStorage or throw */
function getUid(): string {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const uid = user?.uid as string | undefined;
    if (!uid) {
        window.location.href = '/login';
        throw new Error('Redirecting to login page');
    }
    return uid;
}

/** 1️⃣ ADD OR INCREMENT */
export const addToCartAsync = createAsyncThunk<
    CartEntry,
    { productId: string; quantity: number },
    { rejectValue: string }
>(
    'cart/addToCartAsync',
    async ({ productId, quantity }, { dispatch, rejectWithValue }) => {
        let uid: string;
        try { uid = getUid(); } catch (e: any) {
            return rejectWithValue(e.message);
        }
        const userRef = doc(fireDB, 'users', uid);

        try {
            await runTransaction(fireDB, async tx => {
                const snap = await tx.get(userRef);
                const serverCart: CartState = snap.exists() ? (snap.data().cart as CartState) : [];

                const idx = serverCart.findIndex(e => e.productId === productId);
                const updated: CartState =
                    idx >= 0
                        ? serverCart.map((e, i) =>
                            i === idx
                                ? { ...e, quantity: e.quantity + quantity }
                                : e
                        )
                        : [...serverCart, { productId, quantity }];

                tx.set(userRef, { cart: updated }, { merge: true });
            });

            dispatch(addOrUpdate({ productId, quantity }));
            return { productId, quantity };
        } catch (err) {
            console.error(err);
            return rejectWithValue('Failed to add to cart');
        }
    }
);

/** 2️⃣ INCREMENT */
export const incrementQuantityAsync = createAsyncThunk<
    { productId: string },
    { productId: string },
    { rejectValue: string }
>(
    'cart/incrementQuantityAsync',
    async ({ productId }, { dispatch, rejectWithValue }) => {
        let uid: string;
        try { uid = getUid(); } catch (e: any) {
            return rejectWithValue(e.message);
        }
        const userRef = doc(fireDB, 'users', uid);

        try {
            await runTransaction(fireDB, async tx => {
                const snap = await tx.get(userRef);
                const serverCart: CartState = snap.exists() ? (snap.data().cart as CartState) : [];

                const updated = serverCart.map(e =>
                    e.productId === productId
                        ? { ...e, quantity: e.quantity + 1 }
                        : e
                );
                tx.set(userRef, { cart: updated }, { merge: true });
            });

            dispatch(increment({ productId }));
            return { productId };
        } catch (err) {
            console.error(err);
            return rejectWithValue('Failed to increment');
        }
    }
);

/** 3️⃣ DECREMENT (or remove if goes to zero) */
export const decrementQuantityAsync = createAsyncThunk<
    { productId: string },
    { productId: string },
    { rejectValue: string }
>(
    'cart/decrementQuantityAsync',
    async ({ productId }, { dispatch, rejectWithValue }) => {
        let uid: string;
        try { uid = getUid(); } catch (e: any) {
            return rejectWithValue(e.message);
        }
        const userRef = doc(fireDB, 'users', uid);

        try {
            await runTransaction(fireDB, async tx => {
                const snap = await tx.get(userRef);
                const serverCart: CartState = snap.exists() ? (snap.data().cart as CartState) : [];
                const entry = serverCart.find(e => e.productId === productId);

                let updated: CartState;
                if (!entry) {
                    updated = serverCart;
                } else if (entry.quantity > 1) {
                    updated = serverCart.map(e =>
                        e.productId === productId
                            ? { ...e, quantity: e.quantity - 1 }
                            : e
                    );
                } else {
                    updated = serverCart.filter(e => e.productId !== productId);
                }

                tx.set(userRef, { cart: updated }, { merge: true });
            });

            dispatch(decrement({ productId }));
            return { productId };
        } catch (err) {
            console.error(err);
            return rejectWithValue('Failed to decrement');
        }
    }
);

/** 4️⃣ REMOVE ENTIRELY */
export const removeFromCartAsync = createAsyncThunk<
    { productId: string },
    { productId: string },
    { rejectValue: string }
>(
    'cart/removeFromCartAsync',
    async ({ productId }, { dispatch, rejectWithValue }) => {
        let uid: string;
        try { uid = getUid(); } catch (e: any) {
            return rejectWithValue(e.message);
        }
        const userRef = doc(fireDB, 'users', uid);

        try {
            await runTransaction(fireDB, async tx => {
                const snap = await tx.get(userRef);
                const serverCart: CartState = snap.exists() ? (snap.data().cart as CartState) : [];
                const updated = serverCart.filter(e => e.productId !== productId);

                tx.set(userRef, { cart: updated }, { merge: true });
            });

            dispatch(remove({ productId }));
            return { productId };
        } catch (err) {
            console.error(err);
            return rejectWithValue('Failed to remove');
        }
    }
);

/** 5️⃣ HYDRATE FROM FIRESTORE */
export const setCart = createAsyncThunk<CartState, CartState>(
    'cart/setCart',
    async cart => cart
);

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        addOrUpdate: (state, action: PayloadAction<CartEntry>) => {
            const { productId, quantity } = action.payload;
            const existing = state.find(e => e.productId === productId);
            if (existing) {
                existing.quantity += quantity;
            } else {
                state.push({ productId, quantity });
            }
        },
        increment: (state, action: PayloadAction<{ productId: string }>) => {
            const e = state.find(i => i.productId === action.payload.productId);
            if (e) e.quantity += 1;
        },
        decrement: (state, action: PayloadAction<{ productId: string }>) => {
            const e = state.find(i => i.productId === action.payload.productId);
            if (!e) return;
            if (e.quantity > 1) {
                e.quantity -= 1;
            } else {
                return state.filter(i => i.productId !== action.payload.productId);
            }
        },
        remove: (state, action: PayloadAction<{ productId: string }>) => {
            return state.filter(i => i.productId !== action.payload.productId);
        },
    },
    extraReducers: builder => {
        builder.addCase(setCart.fulfilled, (_state, action) => action.payload);
    },
});

export const { addOrUpdate, increment, decrement, remove } = cartSlice.actions;
export default cartSlice.reducer;
