import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell } from 'lucide-react';
import { useNotifications } from './useNotifications';
import NotificationPanel from './NotificationPanel';

export default function NotificationBell() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const bellRef = useRef(null);

  const { unreadCount, badgeText, liveAnnouncement, refresh } = useNotifications();

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) {
      refresh();
    }
  };

  const ariaLabel =
    unreadCount > 0
      ? t('notifications.bellAria', { count: badgeText })
      : t('notifications.bellAriaNone');

  return (
    <div className="relative">
      <button
        ref={bellRef}
        type="button"
        onClick={handleToggle}
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="theme-transition relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] border border-border bg-surface text-text hover:bg-surface-2"
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-[6px] bg-accent-2 px-1 text-[10px] font-bold leading-none text-accent-2-fg tabular-nums"
          >
            {badgeText}
          </span>
        )}
      </button>

      <span className="sr-only" aria-live="polite">
        {liveAnnouncement}
      </span>

      <NotificationPanel
        open={open}
        onClose={() => setOpen(false)}
        returnFocusRef={bellRef}
      />
    </div>
  );
}
