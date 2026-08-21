import { createSlice, type PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { doc, runTransaction } from 'firebase/firestore';
import { fireDB } from '@/firebase/FirebaseConfig';
import { type CartEntry } from "@/types/type.ts";
import {getUid} from "@utility/getUID.ts";

export type CartState = CartEntry[];
const initialState: CartState = [];

function matchesEntry(a: CartEntry, b: { productId: string; size?: string; type?: string }) {
    return (
        a.productId === b.productId &&
        a.size === b.size &&
        a.type === b.type
    );
}

/** 1️⃣ ADD OR INCREMENT */
export const addToCartAsync = createAsyncThunk<
    CartEntry,
    { productId: string; quantity: number; size?: string; type?: string },
    { rejectValue: string }
>(
    'cart/addToCartAsync',
    async ({ productId, quantity, size, type }, { dispatch, rejectWithValue }) => {
        let uid: string;
        try { uid = getUid(); } catch (e) {
            return rejectWithValue(e instanceof Error ? e.message : 'Please log in to continue');
        }
        const userRef = doc(fireDB, 'users', uid);

        try {
            await runTransaction(fireDB, async tx => {
                const snap = await tx.get(userRef);
                const serverCart: CartState = snap.exists() ? (snap.data().cart as CartState) : [];

                const idx = serverCart.findIndex((e: CartEntry) => matchesEntry(e, { productId, size, type }));
                const updated: CartState =
                    idx >= 0
                        ? serverCart.map((e, i) =>
                            i === idx
                                ? { ...e, quantity: e.quantity + quantity }
                                : e
                        )
                        : [...serverCart, { productId, quantity, size, type }];

                const cleanedCart = updated.map(entry =>
                    Object.fromEntries(Object.entries(entry).filter(([, v]) => v !== undefined))
                );

                tx.set(userRef, { cart: cleanedCart }, { merge: true });

            });

            dispatch(addOrUpdate({ productId, quantity, size, type }));
            return { productId, quantity, size, type };
        } catch (err) {
            console.error(err);
            return rejectWithValue('Failed to add to cart');
        }
    }
);

/** 2️⃣ INCREMENT */
export const incrementQuantityAsync = createAsyncThunk<
    { productId: string; size?: string; type?: string },
    { productId: string; size?: string; type?: string },
    { rejectValue: string }
>(
    'cart/incrementQuantityAsync',
    async ({ productId, size, type }, { dispatch, rejectWithValue }) => {
        let uid: string;
        try { uid = getUid(); } catch (e) {
            return rejectWithValue(e instanceof Error ? e.message : 'Please log in to continue');
        }
        const userRef = doc(fireDB, 'users', uid);

        try {
            await runTransaction(fireDB, async tx => {
                const snap = await tx.get(userRef);
                const serverCart: CartState = snap.exists() ? (snap.data().cart as CartState) : [];

                const updated = serverCart.map(e =>
                    matchesEntry(e, { productId, size, type })
                        ? { ...e, quantity: e.quantity + 1 }
                        : e
                );
                tx.set(userRef, { cart: updated }, { merge: true });
            });

            dispatch(increment({ productId, size, type }));
            return { productId, size, type };
        } catch (err) {
            console.error(err);
            return rejectWithValue('Failed to increment');
        }
    }
);

/** 3️⃣ DECREMENT (or remove if goes to zero) */
export const decrementQuantityAsync = createAsyncThunk<
    { productId: string; size?: string; type?: string },
    { productId: string; size?: string; type?: string },
    { rejectValue: string }
>(
    'cart/decrementQuantityAsync',
    async ({ productId, size, type }, { dispatch, rejectWithValue }) => {
        let uid: string;
        try { uid = getUid(); } catch (e) {
            return rejectWithValue(e instanceof Error ? e.message : 'Please log in to continue');
        }
        const userRef = doc(fireDB, 'users', uid);

        try {
            await runTransaction(fireDB, async tx => {
                const snap = await tx.get(userRef);
                const serverCart: CartState = snap.exists() ? (snap.data().cart as CartState) : [];
                const entry = serverCart.find(e => matchesEntry(e, { productId, size, type }));

                let updated: CartState;
                if (!entry) {
                    updated = serverCart;
                } else if (entry.quantity > 1) {
                    updated = serverCart.map(e =>
                        matchesEntry(e, { productId, size, type })
                            ? { ...e, quantity: e.quantity - 1 }
                            : e
                    );
                } else {
                    updated = serverCart.filter(e => !matchesEntry(e, { productId, size, type }));
                }

                tx.set(userRef, { cart: updated }, { merge: true });
            });

            dispatch(decrement({ productId, size, type }));
            return { productId, size, type };
        } catch (err) {
            console.error(err);
            return rejectWithValue('Failed to decrement');
        }
    }
);

/** 4️⃣ REMOVE ENTIRELY */
export const removeFromCartAsync = createAsyncThunk<
    { productId: string; size?: string; type?: string },
    { productId: string; size?: string; type?: string },
    { rejectValue: string }
>(
    'cart/removeFromCartAsync',
    async ({ productId, size, type }, { dispatch, rejectWithValue }) => {
        let uid: string;
        try { uid = getUid(); } catch (e) {
            return rejectWithValue(e instanceof Error ? e.message : 'Please log in to continue');
        }
        const userRef = doc(fireDB, 'users', uid);

        try {
            await runTransaction(fireDB, async tx => {
                const snap = await tx.get(userRef);
                const serverCart: CartState = snap.exists() ? (snap.data().cart as CartState) : [];
                const updated = serverCart.filter(e => !matchesEntry(e, { productId, size, type }));

                tx.set(userRef, { cart: updated }, { merge: true });
            });

            dispatch(remove({ productId, size, type }));
            return { productId, size, type };
        } catch (err) {
            console.error(err);
            return rejectWithValue('Failed to remove');
        }
    }
);

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        // Hydrate from Firestore — payload comes pre-fetched (Login / post-payment)
        setCart(_state, action: PayloadAction<CartState>) {
            return action.payload;
        },
        addOrUpdate: (state, action: PayloadAction<CartEntry>) => {
            const { productId, quantity, size, type } = action.payload;
            const existing = state.find((e: CartEntry) => matchesEntry(e, { productId, size, type }));
            if (existing) {
                existing.quantity += quantity;
            } else {
                state.push({ productId, quantity, size, type });
            }
        },
        increment: (state, action: PayloadAction<{ productId: string; size?: string; type?: string }>) => {
            const { productId, size, type } = action.payload;
            const e = state.find((e: CartEntry) => matchesEntry(e, { productId, size, type }));
            if (e) e.quantity += 1;
        },
        decrement: (state, action: PayloadAction<{ productId: string; size?: string; type?: string }>) => {
            const { productId, size, type } = action.payload;
            const idx = state.findIndex((e: CartEntry) => matchesEntry(e, { productId, size, type }));
            if (idx === -1) return;
            if (state[idx].quantity > 1) {
                state[idx].quantity -= 1;
            } else {
                state.splice(idx, 1);
            }
        },
        remove: (state, action: PayloadAction<{ productId: string; size?: string; type?: string }>) => {
            const { productId, size, type } = action.payload;
            return state.filter((e: CartEntry) => !matchesEntry(e, { productId, size, type }));
        },
    },
});

export const { addOrUpdate, increment, decrement, remove, setCart } = cartSlice.actions;
export default cartSlice.reducer;


