import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCheck, CheckCircle2, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button, ErrorState, SkeletonCard } from '../../components/ui';
import { useNotifications } from './useNotifications';
import { getNotificationRoute } from './notificationUtils';
import NotificationItem from './NotificationItem';

function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(
    container.querySelectorAll(
      'a[href], button:not([disabled]), select:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  );
}

export default function NotificationPanel({ open, onClose, returnFocusRef }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const panelRef = useRef(null);

  const {
    items,
    loading,
    markingAll,
    errorState,
    unreadCount,
    refresh,
    markAsRead,
    markAllAsRead,
  } = useNotifications();

  // Focus first element when opened, restore focus on close, trap Tab & handle Escape
  useEffect(() => {
    if (!open) return undefined;

    const timer = window.setTimeout(() => {
      const focusables = getFocusableElements(panelRef.current);
      if (focusables.length > 0) {
        focusables[0].focus();
      }
    }, 20);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        returnFocusRef?.current?.focus();
        return;
      }

      if (e.key === 'Tab') {
        const focusables = getFocusableElements(panelRef.current);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const handlePointerDown = (e) => {
      const triggerEl = returnFocusRef?.current;
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target) &&
        (!triggerEl || !triggerEl.contains(e.target))
      ) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [open, onClose, returnFocusRef]);

  const handleSelectItem = async (notification) => {
    onClose();
    await markAsRead(notification.id);
    const targetRoute = getNotificationRoute(notification, user?.role);
    navigate(targetRoute);
  };

  const recentItems = items.slice(0, 12);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Mobile backdrop */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-40 bg-black/45 md:hidden"
            aria-hidden="true"
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={t('notifications.title')}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col bg-surface text-text shadow-md md:inset-auto md:right-0 md:top-[calc(100%+8px)] md:h-auto md:max-h-[75vh] md:w-96 md:rounded-[10px] md:border md:border-border"
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-4 py-3">
              <div className="min-w-0">
                <h2 className="font-heading text-lg font-semibold text-text">
                  {t('notifications.title')}
                </h2>
              </div>

              <div className="flex items-center gap-1.5">
                {unreadCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={markAllAsRead}
                    loading={markingAll}
                    className="text-xs text-accent"
                  >
                    <CheckCheck className="h-4 w-4" aria-hidden="true" />
                    <span>{t('notifications.markAllRead')}</span>
                  </Button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    returnFocusRef?.current?.focus();
                  }}
                  aria-label={t('notifications.close')}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] text-muted hover:bg-surface-2 hover:text-text"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-3">
              {loading && recentItems.length === 0 && (
                <div className="space-y-2.5">
                  <SkeletonCard lines={2} className="p-3" />
                  <SkeletonCard lines={2} className="p-3" />
                  <SkeletonCard lines={2} className="p-3" />
                </div>
              )}

              {!loading && errorState && recentItems.length === 0 && (
                <ErrorState
                  message={errorState.message}
                  isNetworkError={errorState.isNetworkError}
                  retryLabel={t('errors.retry')}
                  onRetry={() => refresh({ force: true })}
                />
              )}

              {!loading && !errorState && recentItems.length === 0 && (
                <div className="py-10 text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-[10px] border border-border bg-surface-2 text-accent">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="mt-3 font-heading text-base font-semibold text-text">
                    {t('notifications.emptyTitle')}
                  </p>
                  <p className="mx-auto mt-1 max-w-xs text-xs text-muted">
                    {t('notifications.emptyBody')}
                  </p>
                </div>
              )}

              {recentItems.length > 0 && (
                <ul role="list" className="space-y-1.5">
                  {recentItems.map((item) => (
                    <NotificationItem
                      key={item.id}
                      notification={item}
                      onSelect={handleSelectItem}
                    />
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            <div className="pb-safe shrink-0 border-t border-border px-4 py-2.5">
              <Link
                to="/notifications"
                onClick={onClose}
                className="flex min-h-[44px] w-full items-center justify-center rounded-[6px] border border-border bg-surface-2/60 text-sm font-semibold text-accent hover:bg-surface-2"
              >
                {t('notifications.viewAll')}
              </Link>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
