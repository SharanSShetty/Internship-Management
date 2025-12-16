import React from 'react';
import { Navigate } from 'react-router-dom';

export default function AccessControl({ children }) {
  const token = localStorage.getItem('studenttoken'); 

  if (!token) {
    return <Navigate to="/studlogin" replace />;
  }

  return children;
}