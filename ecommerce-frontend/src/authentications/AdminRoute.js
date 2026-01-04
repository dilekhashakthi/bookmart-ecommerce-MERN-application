import React from "react";
import { Navigate, useLocation } from 'react-router-dom';
import { isAuthenticated } from "./index";

const AdminRoute = ({ children }) => {
    const location = useLocation();

    return isAuthenticated() && isAuthenticated().user.role === 1 ? (
        children
    ) : (
        <Navigate to="/signin" state={{ from: location }} replace />
    );
};

export default AdminRoute;