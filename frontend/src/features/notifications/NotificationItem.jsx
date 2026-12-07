import { useTranslation } from 'react-i18next';
import { Badge } from '../../components/ui';
import {
  formatRelativeTime,
  getLocale,
  getNotificationIcon,
  inferNotificationType,
} from './notificationUtils';

export default function NotificationItem({ notification, onSelect }) {
  const { t, i18n } = useTranslation();
  const locale = getLocale(i18n.language);

  const type = inferNotificationType(notification);
  const Icon = getNotificationIcon(type);
  const isUnread = !notification.read;

  const title =
    notification.cropName && notification.location
      ? `${notification.cropName} · ${notification.location}`
      : notification.cropName || notification.location || t(`notifications.types.${type}`);

  const relativeTime = formatRelativeTime(
    notification.createdAt,
    locale,
    t('notifications.justNow')
  );

  return (
    <li role="listitem">
      <button
        type="button"
        onClick={() => onSelect(notification)}
        className={`theme-transition flex min-h-[56px] w-full items-start gap-3 rounded-[6px] border p-3 text-left transition-colors ${
          isUnread
            ? 'border-accent/30 bg-accent-soft/75 hover:bg-accent-soft'
            : 'border-transparent bg-surface hover:bg-surface-2/70'
        }`}
      >
        <span
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border ${
            type === 'weather'
              ? 'border-accent-2/35 bg-accent-2-soft text-accent-2'
              : type === 'price'
              ? 'border-accent/30 bg-accent-soft text-accent'
              : type === 'crop'
              ? 'border-accent/30 bg-accent-soft text-accent'
              : 'border-border bg-surface-2 text-muted'
          }`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className={`truncate text-sm ${isUnread ? 'font-semibold text-text' : 'font-medium text-text'}`}>
              {title}
            </p>
            <div className="flex shrink-0 items-center gap-1.5">
              {relativeTime && <span className="text-[11px] text-muted">{relativeTime}</span>}
              {isUnread && (
                <span
                  className="h-2 w-2 rounded-full bg-accent-2"
                  aria-label={t('notifications.filters.unread')}
                />
              )}
            </div>
          </div>

          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted">
            {notification.message}
          </p>

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <Badge tone={type === 'weather' ? 'amber' : type === 'price' ? 'accent' : 'neutral'}>
              {t(`notifications.types.${type}`)}
            </Badge>
          </div>
        </div>
      </button>
    </li>
  );
}
