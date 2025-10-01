import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../pages/auth/AuthContext';
import LoadingSpinner from '../components/LoadingSpineer';

export default function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) {
    return <LoadingSpinner label="Checking authentication..." />;
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
} 