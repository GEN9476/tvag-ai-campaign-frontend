import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../pages/auth/AuthContext';
import LoadingSpinner from '../components/LoadingSpineer';

export default function PublicRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner label="Checking authentication..." />;
  }

  // If user is authenticated, redirect to dashboard
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
} 