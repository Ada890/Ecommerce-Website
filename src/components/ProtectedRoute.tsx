import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import {ProtectedRouteProps} from "@/types/type.ts";
import { getStoredUser } from '@/utility/getStoredUser';

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
    const user = getStoredUser();

    if (!user?.role || !allowedRoles.includes(user.role)) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
