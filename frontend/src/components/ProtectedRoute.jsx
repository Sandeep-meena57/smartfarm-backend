import { Navigate, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { parseApiError } from '../api/client';
import { ErrorState } from './ui';

export default function ProtectedRoute() {
  const { token, user, loading, sessionError, retryLoadUser } = useAuth();
  const { t } = useTranslation();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <Loader2 className="h-7 w-7 animate-spin text-accent" aria-hidden="true" />
          <p className="text-sm font-medium text-muted">{t('errors.loadingSession')}</p>
        </div>
      </div>
    );
  }

  if (sessionError && token) {
    const parsed = parseApiError(sessionError, t);
    return (
      <div className="mx-auto mt-10 max-w-md">
        <ErrorState
          message={parsed.message}
          isNetworkError={parsed.isNetworkError}
          retryLabel={t('errors.retry')}
          onRetry={retryLoadUser}
        />
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
