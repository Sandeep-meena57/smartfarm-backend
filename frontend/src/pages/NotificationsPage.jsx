import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Bell, CheckCheck, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button, Card, EmptyState, ErrorState, SkeletonCard } from '../components/ui';
import { FadeUpItem, StaggerGroup } from '../components/MotionPrimitives';
import {
  getNotificationRoute,
  inferNotificationType,
  NotificationItem,
  useNotifications,
} from '../features/notifications';

const READ_FILTERS = ['ALL', 'UNREAD', 'READ'];
const TYPE_FILTERS = ['ALL', 'weather', 'price', 'crop', 'system'];

export default function NotificationsPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();

  const {
    items,
    hasMore,
    loading,
    loadingMore,
    markingAll,
    errorState,
    unreadCount,
    refresh,
    loadMore,
    markAsRead,
    markAllAsRead,
  } = useNotifications();

  const [readFilter, setReadFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (readFilter === 'UNREAD' && item.read) return false;
      if (readFilter === 'READ' && !item.read) return false;
      if (typeFilter !== 'ALL' && inferNotificationType(item) !== typeFilter) return false;
      return true;
    });
  }, [items, readFilter, typeFilter]);

  const handleSelect = async (notification) => {
    await markAsRead(notification.id);
    navigate(getNotificationRoute(notification, user?.role));
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="border-b border-border pb-5">
        {user?.role === 'ADMIN' && (
          <Link
            to="/admin"
            className="mb-3 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-accent hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('nav.backToAdmin')}</span>
          </Link>
        )}

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="editorial-hero font-heading font-semibold text-text">
              {t('notifications.title')}
            </h1>
            <p className="mt-1 text-base text-muted">{t('notifications.subtitle')}</p>
          </div>

          {unreadCount > 0 && (
            <Button variant="secondary" onClick={markAllAsRead} loading={markingAll}>
              <CheckCheck className="h-4 w-4" aria-hidden="true" />
              <span>
                {markingAll ? t('notifications.markingAllRead') : t('notifications.markAllRead')}
              </span>
            </Button>
          )}
        </div>

        {/* Filters */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('notifications.title')}>
            {READ_FILTERS.map((rf) => {
              const labelKey =
                rf === 'ALL'
                  ? 'notifications.filters.all'
                  : rf === 'UNREAD'
                  ? 'notifications.filters.unread'
                  : 'notifications.filters.read';
              const active = readFilter === rf;
              return (
                <button
                  key={rf}
                  type="button"
                  onClick={() => setReadFilter(rf)}
                  aria-pressed={active}
                  className={`theme-transition min-h-[44px] rounded-[6px] border px-3.5 py-2 text-sm font-medium ${
                    active
                      ? 'border-accent bg-accent text-accent-fg'
                      : 'border-border bg-surface text-text hover:bg-surface-2'
                  }`}
                >
                  {t(labelKey)}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('notifications.filters.allTypes')}>
            {TYPE_FILTERS.map((tf) => {
              const labelKey =
                tf === 'ALL'
                  ? 'notifications.filters.allTypes'
                  : `notifications.filters.${tf}`;
              const active = typeFilter === tf;
              return (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTypeFilter(tf)}
                  aria-pressed={active}
                  className={`theme-transition min-h-[44px] rounded-[6px] border px-3 py-2 text-xs font-medium sm:text-sm ${
                    active
                      ? 'border-accent bg-accent-soft text-accent'
                      : 'border-border bg-surface text-muted hover:bg-surface-2 hover:text-text'
                  }`}
                >
                  {t(labelKey)}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {loading && items.length === 0 && (
        <div className="space-y-3">
          <SkeletonCard lines={2} />
          <SkeletonCard lines={2} />
          <SkeletonCard lines={2} />
        </div>
      )}

      {!loading && errorState && items.length === 0 && (
        <ErrorState
          message={errorState.message}
          isNetworkError={errorState.isNetworkError}
          retryLabel={t('errors.retry')}
          onRetry={() => refresh({ force: true })}
        />
      )}

      {!loading && !errorState && items.length === 0 && (
        <EmptyState
          icon={CheckCircle2}
          title={t('notifications.emptyTitle')}
          description={t('notifications.emptyBody')}
        />
      )}

      {!loading && !errorState && items.length > 0 && filteredItems.length === 0 && (
        <EmptyState
          icon={Bell}
          title={t('notifications.emptyFiltered')}
        />
      )}

      {filteredItems.length > 0 && (
        <StaggerGroup className="space-y-4">
          <FadeUpItem>
            <Card className="p-2 sm:p-3">
              <ul role="list" className="divide-y divide-border">
                {filteredItems.map((item) => (
                  <NotificationItem
                    key={item.id}
                    notification={item}
                    onSelect={handleSelect}
                  />
                ))}
              </ul>
            </Card>
          </FadeUpItem>

          {hasMore && (
            <Button
              variant="secondary"
              className="w-full"
              onClick={loadMore}
              loading={loadingMore}
            >
              {loadingMore ? t('notifications.loadingMore') : t('notifications.loadMore')}
            </Button>
          )}
        </StaggerGroup>
      )}
    </div>
  );
}
