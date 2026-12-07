import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { LogOut, MessageSquare, Sprout, Sun, TrendingUp, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button, LanguageSwitcher, ThemeSwitcher } from './ui';

const FARMER_NAV_ITEMS = [
  { to: '/today', key: 'nav.today', Icon: Sun },
  { to: '/my-crops', key: 'nav.myCrops', Icon: Sprout },
  { to: '/prices', key: 'nav.prices', Icon: TrendingUp },
  { to: '/ask-expert', key: 'nav.askExpert', Icon: MessageSquare },
  { to: '/profile', key: 'nav.profile', Icon: User },
];

export default function Layout() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  const isFarmer = user?.role === 'FARMER';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="theme-transition flex min-h-screen flex-col bg-bg text-text">
      <header className="theme-transition sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <NavLink
              to={isFarmer ? '/today' : '/login'}
              className="font-heading text-xl font-bold tracking-tight text-text hover:text-accent sm:text-2xl"
            >
              {t('appName')}
            </NavLink>

            {isFarmer && (
              <nav aria-label="Primary Navigation" className="hidden items-center gap-1 md:flex">
                {FARMER_NAV_ITEMS.map(({ to, key }) => {
                  const isActive = location.pathname === to;
                  return (
                    <NavLink
                      key={to}
                      to={to}
                      className={`relative inline-flex min-h-[40px] items-center px-3 py-2 text-sm font-medium transition-colors ${
                        isActive ? 'text-accent' : 'text-muted hover:text-text'
                      }`}
                    >
                      <span>{t(key)}</span>
                      {isActive && (
                        <motion.span
                          layoutId={prefersReducedMotion ? undefined : 'desktop-nav-underline'}
                          transition={{ duration: 0.22, ease: 'easeOut' }}
                          className="absolute bottom-0 left-3 right-3 h-0.5 bg-accent"
                        />
                      )}
                    </NavLink>
                  );
                })}
              </nav>
            )}
          </div>

          <div className="flex items-center gap-2">
            <ThemeSwitcher />
            <LanguageSwitcher />
            {user && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                aria-label={t('nav.logout')}
                className="hidden sm:inline-flex"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>{t('nav.logout')}</span>
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className={`mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 ${isFarmer ? 'pb-24 md:pb-10' : 'pb-12'}`}>
        <Outlet />
      </main>

      {isFarmer && (
        <nav
          aria-label="Mobile Navigation"
          className="theme-transition fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-surface md:hidden"
        >
          <div className="mx-auto grid max-w-xl grid-cols-5">
            {FARMER_NAV_ITEMS.map(({ to, key, Icon }) => {
              const isActive = location.pathname === to;
              return (
                <NavLink
                  key={to}
                  to={to}
                  className={`relative flex min-h-[58px] flex-col items-center justify-center gap-1 px-1 py-2 text-center text-[11px] font-medium transition-colors ${
                    isActive ? 'text-accent' : 'text-muted hover:text-text'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId={prefersReducedMotion ? undefined : 'mobile-nav-underline'}
                      transition={{ duration: 0.22, ease: 'easeOut' }}
                      className="absolute top-0 left-2 right-2 h-0.5 bg-accent"
                    />
                  )}
                  <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="max-w-full truncate">{t(key)}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
