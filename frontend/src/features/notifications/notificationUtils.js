import { Bell, CloudRain, Sprout, TrendingUp } from 'lucide-react';

export function inferNotificationType(notification) {
  const msg = String(notification?.message || '').toLowerCase();
  const crop = String(notification?.cropName || '').trim();

  if (
    msg.includes('price') ||
    msg.includes('mandi') ||
    msg.includes('quintal') ||
    msg.includes('rate') ||
    msg.includes('market')
  ) {
    return 'price';
  }

  if (
    msg.includes('weather') ||
    msg.includes('rain') ||
    msg.includes('storm') ||
    msg.includes('heat') ||
    msg.includes('frost') ||
    msg.includes('cold') ||
    msg.includes('wind') ||
    msg.includes('humidity') ||
    msg.includes('alert')
  ) {
    return 'weather';
  }

  if (
    crop ||
    msg.includes('crop') ||
    msg.includes('sow') ||
    msg.includes('harvest') ||
    msg.includes('irrigat') ||
    msg.includes('fertiliz') ||
    msg.includes('pest')
  ) {
    return 'crop';
  }

  return 'system';
}

export function getNotificationIcon(type) {
  switch (type) {
    case 'weather':
      return CloudRain;
    case 'price':
      return TrendingUp;
    case 'crop':
      return Sprout;
    default:
      return Bell;
  }
}

export function getNotificationRoute(notification, userRole) {
  if (userRole === 'ADMIN') {
    return '/admin';
  }
  const type = inferNotificationType(notification);
  if (type === 'price') return '/prices';
  if (type === 'crop') return '/my-crops';
  return '/today';
}

export function getLocale(lang) {
  if (lang?.startsWith('hi')) return 'hi-IN';
  if (lang?.startsWith('mr')) return 'mr-IN';
  if (lang?.startsWith('pa')) return 'pa-IN';
  return 'en-IN';
}

export function formatRelativeTime(dateInput, locale, justNowLabel = 'Just now') {
  if (!dateInput) return '';
  const dt = new Date(dateInput);
  if (Number.isNaN(dt.getTime())) return String(dateInput);

  const diffSeconds = Math.round((dt.getTime() - Date.now()) / 1000);
  const absSeconds = Math.abs(diffSeconds);

  if (absSeconds < 45) {
    return justNowLabel;
  }

  if (typeof Intl !== 'undefined' && typeof Intl.RelativeTimeFormat === 'function') {
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    if (absSeconds < 3600) {
      return rtf.format(Math.round(diffSeconds / 60), 'minute');
    }
    if (absSeconds < 86400) {
      return rtf.format(Math.round(diffSeconds / 3600), 'hour');
    }
    if (absSeconds < 2592000) {
      return rtf.format(Math.round(diffSeconds / 86400), 'day');
    }
  }

  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
  }).format(dt);
}
