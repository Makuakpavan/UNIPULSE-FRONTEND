import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/lib/authStore';
import { useEffect } from 'react';
import api from '@/lib/api';
import { LoadingOverlay } from '@/components/ui/Spinner';

export function ProtectedRoute({ children, adminOnly = false }: { children: React.ReactNode; adminOnly?: boolean }) {
  const { user, isAuthenticated, isLoading, setUser, logout } = useAuthStore();

  useEffect(() => {
    const checkAuth = async () => {
      if (!isAuthenticated && localStorage.getItem('accessToken')) {
        try {
          const { data } = await api.get('/auth/me');
          if (data.data?.user) {
            setUser(data.data.user);
          }
        } catch {
          logout();
        }
      }
    };
    checkAuth();
  }, []);

  if (isLoading) {
    return <LoadingOverlay message="Checking authentication..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user?.role !== 'institution_admin' && user?.role !== 'super_admin') {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
