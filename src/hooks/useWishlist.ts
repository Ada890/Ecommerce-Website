import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { fireDB } from '@/firebase/FirebaseConfig';

export function useWishlist(uid: string | null) {
    const [wishlist, setWishlist] = useState<string[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    // fetch wishlist on mount or uid change
    useEffect(() => {
        if (!uid) {
            setWishlist([]);
            setLoading(false);
            return;
        }
        const fetchWishlist = async () => {
            setLoading(true);
            const userRef = doc(fireDB, 'users', uid);
            const snap = await getDoc(userRef);
            const data = snap.exists() ? snap.data() : {};
            setWishlist(Array.isArray(data.wishlist) ? data.wishlist : []);
            setLoading(false);
        };
        fetchWishlist();
    }, [uid]);

    const toggleWishlist = useCallback(
        async (productId: string) => {
            if (!uid) return;
            const userRef = doc(fireDB, 'users', uid);
            const isPresent = wishlist.includes(productId);
            const update = isPresent
                ? {wishlist: arrayRemove(productId)}
                : {wishlist: arrayUnion(productId)};
            await updateDoc(userRef, update);
            setWishlist(prev =>
                isPresent ? prev.filter(id => id !== productId) : [...prev, productId]
            );
        },
        [uid, wishlist]
    );

    return {wishlist, toggleWishlist, loading};
}