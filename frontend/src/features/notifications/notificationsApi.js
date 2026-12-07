import axios from 'axios';
import client from '../../api/client';

export function isRequestCanceled(error) {
  return (
    axios.isCancel(error) ||
    error?.code === 'ERR_CANCELED' ||
    error?.name === 'AbortError'
  );
}

export async function fetchNotifications({ page = 0, size = 20, signal } = {}) {
  const { data } = await client.get('/api/notifications', {
    params: {
      page,
      size,
      sort: 'createdAt,desc',
    },
    signal,
  });
  return data;
}

export async function markNotificationAsRead(id, { signal } = {}) {
  const { data } = await client.put(`/api/notifications/${id}/read`, null, {
    signal,
  });
  return data;
}
