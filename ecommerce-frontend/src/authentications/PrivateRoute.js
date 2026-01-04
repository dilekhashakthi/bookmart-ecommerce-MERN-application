import React from "react";
import { Navigate, useLocation } from 'react-router-dom';
import { isAuthenticated } from "./index";

const PrivateRoute = ({ children }) => {
    const location = useLocation();

    return isAuthenticated() ? (
        children
    ) : (
        <Navigate to="/signin" 
        state={{ from: location }} replace />
    );
};

export default PrivateRoute;