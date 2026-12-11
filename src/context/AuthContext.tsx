import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, fireDB } from '@/firebase/FirebaseConfig';
import { USER_ROLES, type AuthContextType, type StoredUser, type ThemeMode, type UserRole } from '@/types/type';
import { getStoredUser } from '@/utility/getStoredUser';

const USER_STORAGE_KEY = 'user';

const AuthContext = createContext<AuthContextType | null>(null);

function readStoredMode(): ThemeMode {
    return localStorage.getItem('mode') === 'dark' ? 'dark' : 'light';
}

function isValidRole(role: unknown): role is UserRole {
    return typeof role === 'string' && (USER_ROLES as readonly string[]).includes(role);
}

function persistUser(user: StoredUser | null) {
    if (!user) {
        localStorage.removeItem(USER_STORAGE_KEY);
        return;
    }

    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export const AuthProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
    const [user, setUser] = useState<StoredUser | null>(() => getStoredUser());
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
                const data = userSnap.exists() ? userSnap.data() : undefined;
                const firestoreRole = isValidRole(data?.role) ? data.role : 'user';
                const firestoreName = typeof data?.name === 'string' ? data.name : undefined;

                const nextUser: StoredUser = {
                    uid: firebaseUser.uid,
                    email: firebaseUser.email,
                    name: firestoreName ?? firebaseUser.displayName,
                    role: firestoreRole,
                    mode: readStoredMode(),
                };

                persistUser(nextUser);
                setUser(nextUser);
            } catch {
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

    const value = useMemo<AuthContextType>(
        () => ({
            user,
            loading,
            isAuthenticated: Boolean(user),
            logout: async () => {
                await signOut(auth);
                persistUser(null);
                setUser(null);
            },
        }),
        [loading, user],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextType {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }

    return context;
}