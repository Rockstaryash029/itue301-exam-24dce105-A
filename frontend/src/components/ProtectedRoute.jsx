import React from "react";

import {
  Navigate,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, allowedRole }) {

  const {
    isAuthenticated,
    user,
    loading,
  } = useAuth();

  const location = useLocation();

  // Wait until authentication is checked
  if (loading) {

    return <h2>Checking authentication...</h2>;

  }

  // Redirect unauthenticated users
  if (!isAuthenticated) {

    return (
      <Navigate
        to="/"
        replace
        state={{ from: location }}
      />
    );

  }

  // Check user role
  if (
    allowedRole &&
    user?.role !== allowedRole
  ) {

    return <Navigate to="/" replace />;

  }

  // Allow authorized users
  return children;

}

export default ProtectedRoute;