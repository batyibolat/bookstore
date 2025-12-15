import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { CircularProgress, Box } from '@mui/material';

const AdminRoute = ({ children }) => {
  const { isAuthenticated, loading, user, isAdmin } = useSelector((state) => state.auth);

  // ДОБАВЬТЕ для отладки:
  console.log('AdminRoute debug:', { user, isAdmin, isAuthenticated });

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // ИСПРАВЬТЕ эту строку:
  // Было: const isAdmin = user?.role === 'admin';
  // Стало: использовать isAdmin из Redux состояния
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default AdminRoute;