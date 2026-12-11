import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { doc, onSnapshot, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { fireDB } from '@/firebase/FirebaseConfig';
import { useAuth } from '@/context/AuthContext';

export interface WishlistContextType {
    wishlist: string[];
    loading: boolean;
    toggleWishlist: (productId: string) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | null>(null);

interface WishlistState {
    ownerUid: string | null;
    items: string[];
    loaded: boolean;
}

/**
 * Single live wishlist subscription for the signed-in user. Every product
 * card, the detail page and the wishlist page read from here, so the user
 * document is fetched once instead of once per card.
 */
export const WishlistProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
    const { user } = useAuth();
    const uid = user?.uid ?? null;
    const [state, setState] = useState<WishlistState>({ ownerUid: null, items: [], loaded: false });

    useEffect(() => {
        if (!uid) return () => {};
        const userRef = doc(fireDB, 'users', uid);
        const unsubscribe = onSnapshot(
            userRef,
            snap => {
                const data: unknown = snap.exists() ? snap.data() : null;
                const raw =
                    data && typeof data === 'object'
                        ? (data as Record<string, unknown>).wishlist
                        : undefined;
                const items = Array.isArray(raw)
                    ? raw.filter((x): x is string => typeof x === 'string')
                    : [];
                setState({ ownerUid: uid, items, loaded: true });
            },
            () => {
                setState({ ownerUid: uid, items: [], loaded: true });
            },
        );
        return unsubscribe;
    }, [uid]);

    const wishlist = useMemo(
        () => (uid && state.ownerUid === uid ? state.items : []),
        [state.items, state.ownerUid, uid],
    );

    const toggleWishlist = useCallback(
        async (productId: string) => {
            if (!uid) return;
            const isPresent = wishlist.includes(productId);

            setState(prev => ({
                ownerUid: uid,
                loaded: true,
                items: isPresent
                    ? prev.items.filter(id => id !== productId)
                    : [...prev.items, productId],
            }));

            try {
                await updateDoc(doc(fireDB, 'users', uid), {
                    wishlist: isPresent ? arrayRemove(productId) : arrayUnion(productId),
                });
            } catch {
                setState(prev => ({
                    ownerUid: uid,
                    loaded: true,
                    items: isPresent
                        ? [...prev.items, productId]
                        : prev.items.filter(id => id !== productId),
                }));
                toast.error('Could not update your wishlist. Please try again.');
            }
        },
        [uid, wishlist],
    );

    const value = useMemo<WishlistContextType>(
        () => ({
            wishlist,
            loading: Boolean(uid) && (state.ownerUid !== uid || !state.loaded),
            toggleWishlist,
        }),
        [wishlist, state.ownerUid, state.loaded, uid, toggleWishlist],
    );

    return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
};

export function useWishlistContext(): WishlistContextType {
    const context = useContext(WishlistContext);
    if (!context) {
        throw new Error('useWishlistContext must be used within WishlistProvider');
    }
    return context;
}