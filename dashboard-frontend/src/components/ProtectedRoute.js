import React from 'react';
import { Navigate } from 'react-router-dom';
import { isAuthenticated } from '../services/api';

const ProtectedRoute = ({ children }) => {
  const authenticated = isAuthenticated();
  
  return authenticated ? children : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
