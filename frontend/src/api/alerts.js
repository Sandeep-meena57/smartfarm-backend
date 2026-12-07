import client from './client';

export async function fetchPestAlerts({ page = 0, size = 20, region = '' } = {}) {
  const trimmed = region.trim();
  if (trimmed) {
    const { data } = await client.get('/api/alerts/region', {
      params: { region: trimmed, page, size },
    });
    return data;
  }
  const { data } = await client.get('/api/alerts', {
    params: { page, size },
  });
  return data;
}

export async function createPestAlert(payload) {
  const { data } = await client.post('/api/alerts/add', payload);
  return data;
}
