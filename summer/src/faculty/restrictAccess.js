import React from 'react';
import { Navigate } from 'react-router-dom';

export default function RestrictAccess({ children }) {
  const token = localStorage.getItem('factoken');
  
  if (!token) {
    return <Navigate to="/faclogin" replace />;
  }

  return children;
}
