import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import type { ProtectedRouteProps } from '@/types/type';
import { useAuth } from '@/context/AuthContext';
import { getStoredUser } from '@/utility/getStoredUser';

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
    const { user } = useAuth();
    const activeUser = user ?? getStoredUser();

    if (!activeUser?.role || !allowedRoles.includes(activeUser.role)) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;