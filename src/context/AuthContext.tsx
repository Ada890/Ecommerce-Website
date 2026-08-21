import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, fireDB } from '@/firebase/FirebaseConfig';
import type { AuthContextType, StoredUser, UserRole } from '@/types/type';

const USER_STORAGE_KEY = 'user';

const AuthContext = createContext<AuthContextType | null>(null);

function readStoredMode() {
    return localStorage.getItem('mode') === 'dark' ? 'dark' : 'light';
}

function persistUser(user: StoredUser | null) {
    if (!user) {
        localStorage.removeItem(USER_STORAGE_KEY);
        return;
    }

    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export const AuthProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
    const [user, setUser] = useState<StoredUser | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async firebaseUser => {
            if (!firebaseUser) {
                persistUser(null);
                setUser(null);
                setLoading(false);
                return;
            }

            try {
                const userDocRef = doc(fireDB, 'users', firebaseUser.uid);
                const userSnap = await getDoc(userDocRef);
                const firestoreRole = userSnap.exists() ? (userSnap.data().role as UserRole | undefined) : undefined;
                const firestoreName = userSnap.exists() ? (userSnap.data().name as string | undefined) : undefined;

                const nextUser: StoredUser = {
                    uid: firebaseUser.uid,
                    email: firebaseUser.email,
                    name: firestoreName ?? firebaseUser.displayName,
                    role: firestoreRole ?? 'user',
                    mode: readStoredMode(),
                };

                persistUser(nextUser);
                setUser(nextUser);
            } catch (error) {
                console.error('Failed to hydrate auth session', error);

                const nextUser: StoredUser = {
                    uid: firebaseUser.uid,
                    email: firebaseUser.email,
                    name: firebaseUser.displayName,
                    role: 'user',
                    mode: readStoredMode(),
                };

                persistUser(nextUser);
                setUser(nextUser);
            } finally {
                setLoading(false);
            }
        });

        return unsubscribe;
    }, []);

    const value = useMemo<AuthContextType>(() => ({
        user,
        loading,
        isAuthenticated: Boolean(user),
        logout: async () => {
            await signOut(auth);
            persistUser(null);
        },
    }), [loading, user]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }

    return context;
}
