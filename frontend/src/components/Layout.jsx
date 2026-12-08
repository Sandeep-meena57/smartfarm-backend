import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Bell,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Sprout,
  Sun,
  TrendingUp,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { NotificationBell } from '../features/notifications';
import { Button, LanguageSwitcher, Modal, ThemeSwitcher } from './ui';

const DESKTOP_FARMER_NAV = [
  { to: '/today', key: 'nav.today', Icon: Sun },
  { to: '/my-crops', key: 'nav.myCrops', Icon: Sprout },
  { to: '/prices', key: 'nav.prices', Icon: TrendingUp },
  { to: '/ask-expert', key: 'nav.askExpert', Icon: MessageSquare },
  { to: '/profile', key: 'nav.profile', Icon: User },
];

const MOBILE_BOTTOM_NAV = [
  { to: '/today', key: 'nav.today', Icon: Sun },
  { to: '/my-crops', key: 'nav.myCrops', Icon: Sprout },
  { to: '/prices', key: 'nav.prices', Icon: TrendingUp },
  { to: '/ask-expert', key: 'nav.askExpert', Icon: MessageSquare },
];

export default function Layout() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { theme, cycleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  const [moreOpen, setMoreOpen] = useState(false);

  const isFarmer = user?.role === 'FARMER';
  const isMoreActive =
    location.pathname === '/profile' || location.pathname === '/notifications';

  const handleLogout = () => {
    setMoreOpen(false);
    logout();
    navigate('/login');
  };

  const MobileThemeCycleIcon = theme === 'dark' ? Moon : theme === 'earth' ? Sprout : Sun;

  return (
    <div className="theme-transition flex min-h-[100dvh] flex-col bg-bg text-text">
      <header className="theme-transition sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-6">
            <NavLink
              to={isFarmer ? '/today' : user ? '/admin' : '/login'}
              className="truncate font-heading text-lg font-bold tracking-tight text-text hover:text-accent sm:text-2xl"
            >
              {t('appName')}
            </NavLink>

            {isFarmer && (
              <nav aria-label="Primary Navigation" className="hidden items-center gap-1 md:flex">
                {DESKTOP_FARMER_NAV.map(({ to, key }) => {
                  const isActive = location.pathname === to;
                  return (
                    <NavLink
                      key={to}
                      to={to}
                      className={`relative inline-flex min-h-[44px] items-center px-3 py-2 text-sm font-medium transition-colors ${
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

          <div className="flex shrink-0 items-center gap-2">
            {/* Compact controls on mobile when logged out; bell always visible when logged in */}
            {!user && (
              <button
                type="button"
                onClick={cycleTheme}
                aria-label={t('theme.label')}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] border border-border bg-surface text-text hover:bg-surface-2 sm:hidden"
              >
                <MobileThemeCycleIcon className="h-5 w-5" aria-hidden="true" />
              </button>
            )}

            <div className="hidden sm:block">
              <ThemeSwitcher />
            </div>

            <div className={!user ? 'block' : 'hidden sm:block'}>
              <LanguageSwitcher />
            </div>

            {user && <NotificationBell />}

            {user && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                aria-label={t('nav.logout')}
                className="hidden md:inline-flex"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>{t('nav.logout')}</span>
              </Button>
            )}
          </div>
        </div>
      </header>

      <main
        className={`mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 sm:py-6 ${
          isFarmer ? 'pb-24 md:pb-10' : 'pb-12'
        }`}
      >
        <Outlet />
      </main>

      {isFarmer && (
        <nav
          aria-label="Mobile Navigation"
          className="pb-safe theme-transition fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-surface md:hidden"
        >
          <div className="mx-auto grid max-w-xl grid-cols-5">
            {MOBILE_BOTTOM_NAV.map(({ to, key, Icon }) => {
              const isActive = location.pathname === to;
              return (
                <NavLink
                  key={to}
                  to={to}
                  className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-center text-[11px] font-medium transition-colors ${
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

            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              aria-label={t('nav.more')}
              aria-expanded={moreOpen}
              className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-center text-[11px] font-medium transition-colors ${
                isMoreActive || moreOpen ? 'text-accent' : 'text-muted hover:text-text'
              }`}
            >
              {isMoreActive && (
                <span className="absolute top-0 left-2 right-2 h-0.5 bg-accent" />
              )}
              <Menu className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="max-w-full truncate">{t('nav.more')}</span>
            </button>
          </div>
        </nav>
      )}

      {/* Mobile "More" Drawer */}
      <Modal
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        title={t('nav.more')}
        closeLabel={t('myCrops.close')}
      >
        <div className="space-y-5">
          <div className="space-y-1.5">
            <NavLink
              to="/profile"
              onClick={() => setMoreOpen(false)}
              className="flex min-h-[44px] items-center gap-3 rounded-[6px] border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text hover:bg-surface-2"
            >
              <User className="h-4 w-4 text-accent" aria-hidden="true" />
              <span>{t('nav.profile')}</span>
            </NavLink>

            <NavLink
              to="/notifications"
              onClick={() => setMoreOpen(false)}
              className="flex min-h-[44px] items-center gap-3 rounded-[6px] border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text hover:bg-surface-2"
            >
              <Bell className="h-4 w-4 text-accent" aria-hidden="true" />
              <span>{t('notifications.title')}</span>
            </NavLink>
          </div>

          <div className="space-y-3 border-t border-border pt-4">
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
                {t('theme.label')}
              </p>
              <ThemeSwitcher showLabels className="w-full justify-between" />
            </div>

            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
                {t('language.switchLabel')}
              </p>
              <LanguageSwitcher fullWidth />
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <Button
              variant="ghost"
              className="w-full text-danger hover:bg-danger-soft"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>{t('nav.logout')}</span>
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
