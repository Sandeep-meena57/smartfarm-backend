import client from './client';

export async function fetchToday() {
  const { data } = await client.get('/api/today');
  return data;
}
