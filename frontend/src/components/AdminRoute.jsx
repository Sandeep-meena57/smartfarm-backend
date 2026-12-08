import { Navigate, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminRoute() {
  const { token, user, loading } = useAuth();
  const { t } = useTranslation();

  if (loading) {
    return (
      <div className="theme-transition flex min-h-screen items-center justify-center bg-bg px-4 text-text">
        <div className="flex flex-col items-center gap-3 text-center">
          <Loader2 className="h-7 w-7 animate-spin text-accent" aria-hidden="true" />
          <p className="text-sm font-medium text-muted">{t('errors.loadingSession')}</p>
        </div>
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'ADMIN') {
    return <Navigate to="/today" replace />;
  }

  return <Outlet />;
}
