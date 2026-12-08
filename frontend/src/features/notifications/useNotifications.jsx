import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { parseApiError } from '../../api/client';
import { useToast } from '../../components/ui';
import {
  fetchNotifications,
  isRequestCanceled,
  markNotificationAsRead,
} from './notificationsApi';

const POLL_INTERVAL_MS = 60000;
const REFRESH_DEBOUNCE_MS = 1500;
const PAGE_SIZE = 20;

const NotificationsContext = createContext(null);

export function NotificationsProvider({ children }) {
  const { t } = useTranslation();
  const { token, user } = useAuth();
  const { showToast } = useToast();

  const isAuthenticated = Boolean(token && user);

  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  const abortControllerRef = useRef(null);
  const lastFetchedAtRef = useRef(0);
  const prevUnreadCountRef = useRef(null);

  const cancelInFlight = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  const loadNotifications = useCallback(
    async ({ pageNum = 0, append = false, force = false } = {}) => {
      if (!isAuthenticated) return;

      const now = Date.now();
      if (!force && !append && now - lastFetchedAtRef.current < REFRESH_DEBOUNCE_MS) {
        return;
      }

      if (!append) {
        cancelInFlight();
      }
      const controller = new AbortController();
      if (!append) {
        abortControllerRef.current = controller;
      }

      if (append) {
        setLoadingMore(true);
      } else {
        setLoading((prev) => prev || items.length === 0);
      }
      setErrorState(null);

      try {
        const data = await fetchNotifications({
          page: pageNum,
          size: PAGE_SIZE,
          signal: controller.signal,
        });
        const content = Array.isArray(data?.content) ? data.content : [];
        lastFetchedAtRef.current = Date.now();

        setItems((prev) => {
          const next = append
            ? [
                ...prev,
                ...content.filter((item) => !prev.some((existing) => existing.id === item.id)),
              ]
            : content;

          const nextUnread = next.filter((n) => !n.read).length;
          if (
            prevUnreadCountRef.current !== null &&
            nextUnread > prevUnreadCountRef.current
          ) {
            const delta = nextUnread - prevUnreadCountRef.current;
            setLiveAnnouncement(t('notifications.newArrived', { count: delta }));
          }
          prevUnreadCountRef.current = nextUnread;
          return next;
        });

        setPage(data?.number ?? pageNum);
        setHasMore(data ? !data.last : false);
      } catch (error) {
        if (isRequestCanceled(error)) return;
        setErrorState(parseApiError(error, t));
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [isAuthenticated, cancelInFlight, items.length, t]
  );

  // Initial load & cleanup on logout
  useEffect(() => {
    if (!isAuthenticated) {
      cancelInFlight();
      setItems([]);
      setPage(0);
      setHasMore(false);
      setLoading(false);
      setErrorState(null);
      prevUnreadCountRef.current = null;
      lastFetchedAtRef.current = 0;
      return undefined;
    }

    loadNotifications({ pageNum: 0, force: true });
    return () => {
      cancelInFlight();
    };
  }, [isAuthenticated, cancelInFlight, loadNotifications]);

  // Visibility-aware 60s polling
  useEffect(() => {
    if (!isAuthenticated) return undefined;

    let timerId = null;

    const startPolling = () => {
      if (timerId !== null) return;
      timerId = window.setInterval(() => {
        if (document.visibilityState === 'visible') {
          loadNotifications({ pageNum: 0, force: true });
        }
      }, POLL_INTERVAL_MS);
    };

    const stopPolling = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        if (Date.now() - lastFetchedAtRef.current >= POLL_INTERVAL_MS) {
          loadNotifications({ pageNum: 0, force: true });
        }
        startPolling();
      } else {
        stopPolling();
      }
    };

    if (document.visibilityState === 'visible') {
      startPolling();
    }
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      stopPolling();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isAuthenticated, loadNotifications]);

  const markAsRead = useCallback(
    async (id) => {
      const target = items.find((n) => n.id === id);
      if (!target || target.read) return true;

      // Optimistic update
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));

      try {
        const updated = await markNotificationAsRead(id);
        setItems((prev) =>
          prev.map((n) => (n.id === id ? { ...n, ...updated, read: true } : n))
        );
        return true;
      } catch (error) {
        if (!isRequestCanceled(error)) {
          // Rollback
          setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: false } : n)));
          showToast({ message: t('notifications.markReadError'), tone: 'error' });
        }
        return false;
      }
    },
    [items, showToast, t]
  );

  const markAllAsRead = useCallback(async () => {
    const unreadIds = items.filter((n) => !n.read).map((n) => n.id);
    if (unreadIds.length === 0) return;

    setMarkingAll(true);
    // Optimistic batch update
    setItems((prev) => prev.map((n) => (unreadIds.includes(n.id) ? { ...n, read: true } : n)));

    const results = await Promise.allSettled(
      unreadIds.map((id) => markNotificationAsRead(id))
    );

    const failedIds = new Set();
    results.forEach((res, idx) => {
      if (res.status === 'rejected') {
        failedIds.add(unreadIds[idx]);
      }
    });

    if (failedIds.size > 0) {
      setItems((prev) =>
        prev.map((n) => (failedIds.has(n.id) ? { ...n, read: false } : n))
      );
      showToast({ message: t('notifications.markReadError'), tone: 'error' });
    } else {
      showToast({ message: t('notifications.markedAllReadSuccess'), tone: 'success' });
    }
    setMarkingAll(false);
  }, [items, showToast, t]);

  const unreadCount = useMemo(
    () => items.filter((n) => !n.read).length,
    [items]
  );

  const badgeText = unreadCount > 9 ? '9+' : String(unreadCount);

  return (
    <NotificationsContext.Provider
      value={{
        items,
        page,
        hasMore,
        loading,
        loadingMore,
        markingAll,
        errorState,
        unreadCount,
        badgeText,
        liveAnnouncement,
        refresh: (opts) => loadNotifications({ pageNum: 0, ...opts }),
        loadMore: () => loadNotifications({ pageNum: page + 1, append: true, force: true }),
        markAsRead,
        markAllAsRead,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) {
    throw new Error('useNotifications must be used within a NotificationsProvider');
  }
  return ctx;
}
