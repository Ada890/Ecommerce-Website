import { useAuth } from '@/context/AuthContext';

export function useUser() {
    const { user, loading, isAuthenticated } = useAuth();

    return {
        uid: user?.uid ?? '',
        user,
        loading,
        isAuthenticated,
    };
}
