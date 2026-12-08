import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationsProvider } from './features/notifications';
import { ToastProvider, SkeletonCard } from './components/ui';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const TodayPage = lazy(() => import('./pages/TodayPage'));
const MyCropsPage = lazy(() => import('./pages/MyCropsPage'));
const PricesPage = lazy(() => import('./pages/PricesPage'));
const AskExpertPage = lazy(() => import('./pages/AskExpertPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));

function RouteLoader() {
  return (
    <div className="space-y-4 py-2">
      <SkeletonCard lines={2} />
      <SkeletonCard lines={3} />
    </div>
  );
}

function RootRedirect() {
  const { user, token } = useAuth();
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }
  return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/today'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <NotificationsProvider>
            <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-8"><RouteLoader /></div>}>
              <Routes>
                <Route element={<Layout />}>
                  <Route path="/" element={<RootRedirect />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />

                  <Route element={<ProtectedRoute />}>
                    <Route path="/today" element={<TodayPage />} />
                    <Route path="/my-crops" element={<MyCropsPage />} />
                    <Route path="/prices" element={<PricesPage />} />
                    <Route path="/ask-expert" element={<AskExpertPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/notifications" element={<NotificationsPage />} />
                  </Route>
                </Route>

                <Route element={<AdminRoute />}>
                  <Route path="/admin" element={<AdminPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </NotificationsProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
