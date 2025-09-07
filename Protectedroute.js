// src/components/ProtectedRoute.js
import React from "react";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token"); // or use context/state

  if (!token) {
    // if no token → redirect to login
    return <Navigate to="/login" replace />;
  }

  return children; // if logged in → render child component
};

export default ProtectedRoute;
