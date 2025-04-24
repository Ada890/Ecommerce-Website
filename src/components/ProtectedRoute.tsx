import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import {ProtectedRouteProps} from "../types/type.ts";

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
    const stored = localStorage.getItem('user');
    const user = stored ? JSON.parse(stored) : null;

    if (!user || !allowedRoles.includes(user.role)) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;