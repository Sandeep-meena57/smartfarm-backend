import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Bell,
  Bug,
  FlaskConical,
  LogOut,
  Menu,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Sprout,
  TrendingUp,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { NotificationBell } from '../features/notifications';
import { Badge, Button, LanguageSwitcher, ThemeSwitcher } from './ui';

const ADMIN_TABS = [
  { id: 'questions', key: 'admin.tabs.questions', Icon: MessageSquare },
  { id: 'prices', key: 'admin.tabs.prices', Icon: TrendingUp },
  { id: 'crops', key: 'admin.tabs.crops', Icon: Sprout },
  { id: 'fertilizers', key: 'admin.tabs.fertilizers', Icon: FlaskConical },
  { id: 'pestAlerts', key: 'admin.tabs.pestAlerts', Icon: Bug },
];

export default function AdminLayout({ activeTab, onTabChange, children }) {
  const { t } = useTranslation();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSelectTab = (id) => {
    onTabChange(id);
    setDrawerOpen(false);
  };

  return (
    <div className="theme-transition flex min-h-[100dvh] flex-col bg-bg text-text">
      <header className="theme-transition sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={t('admin.menuLabel')}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] border border-border bg-surface text-text hover:bg-surface-2 md:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <span className="truncate font-heading text-lg font-bold tracking-tight text-text sm:text-2xl">
              {t('appName')}
            </span>
            <Badge tone="amber">{t('admin.badge')}</Badge>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden md:block">
              <ThemeSwitcher />
            </div>
            <div className="hidden md:block">
              <LanguageSwitcher />
            </div>
            <NotificationBell />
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
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-6xl flex-1 gap-6 px-4 py-5 sm:px-6 sm:py-6">
        {/* Collapsible Desktop Sidebar */}
        <aside
          className={`hidden shrink-0 transition-[width] duration-200 md:block ${
            collapsed ? 'w-16' : 'w-56'
          }`}
        >
          <div className="sticky top-20 rounded-[10px] border border-border bg-surface p-2 shadow-sm">
            <div className="mb-2 flex justify-end border-b border-border pb-2">
              <button
                type="button"
                onClick={() => setCollapsed((prev) => !prev)}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] text-muted hover:bg-surface-2 hover:text-text"
              >
                {collapsed ? (
                  <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            <nav aria-label="Admin Navigation" className="space-y-1">
              {ADMIN_TABS.map(({ id, key, Icon }) => {
                const isActive = activeTab === id;
                const label = t(key);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectTab(id)}
                    title={collapsed ? label : undefined}
                    aria-label={label}
                    className={`relative flex min-h-[44px] w-full items-center gap-3 rounded-[6px] px-3 py-2 text-left text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-accent-soft text-accent'
                        : 'text-muted hover:bg-surface-2 hover:text-text'
                    } ${collapsed ? 'justify-center px-0' : ''}`}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 bg-accent" />
                    )}
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {!collapsed && <span className="truncate">{label}</span>}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        <main className="min-w-0 flex-1 pb-12">{children}</main>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Admin Navigation"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setDrawerOpen(false);
            }}
            className="fixed inset-0 z-50 flex bg-black/50 md:hidden"
          >
            <motion.div
              initial={prefersReducedMotion ? false : { x: '-100%' }}
              animate={{ x: 0 }}
              exit={prefersReducedMotion ? undefined : { x: '-100%' }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="pb-safe flex h-[100dvh] w-72 max-w-[85vw] flex-col overflow-y-auto border-r border-border bg-surface p-4 shadow-md"
            >
              <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="font-heading text-lg font-bold text-text">{t('appName')}</span>
                  <Badge tone="amber">{t('admin.badge')}</Badge>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] text-muted hover:bg-surface-2 hover:text-text"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <nav className="space-y-1">
                {ADMIN_TABS.map(({ id, key, Icon }) => {
                  const isActive = activeTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleSelectTab(id)}
                      className={`flex min-h-[44px] w-full items-center gap-3 rounded-[6px] px-3 py-2 text-left text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-accent-soft text-accent'
                          : 'text-muted hover:bg-surface-2 hover:text-text'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{t(key)}</span>
                    </button>
                  );
                })}

                <Link
                  to="/notifications"
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-[6px] px-3 py-2 text-left text-sm font-medium text-muted hover:bg-surface-2 hover:text-text"
                >
                  <Bell className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t('notifications.title')}</span>
                </Link>
              </nav>

              <div className="mt-6 space-y-3 border-t border-border pt-4">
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
                <Button
                  variant="ghost"
                  className="w-full text-danger hover:bg-danger-soft"
                  onClick={handleLogout}
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>{t('nav.logout')}</span>
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
