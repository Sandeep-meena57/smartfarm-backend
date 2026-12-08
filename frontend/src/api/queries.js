import client from './client';

export async function submitQuery(questions) {
  const { data } = await client.post('/api/queries', { questions });
  return data;
}

export async function fetchMyQueries(page = 0, size = 20) {
  const { data } = await client.get('/api/queries/my', {
    params: { page, size },
  });
  return data;
}

export async function fetchAllQueries(page = 0, size = 20) {
  const { data } = await client.get('/api/queries', {
    params: { page, size },
  });
  return data;
}

export async function answerQuery(id, answers) {
  const { data } = await client.put(`/api/queries/${id}`, { answers });
  return data;
}

export async function deleteQuery(id) {
  const { data } = await client.delete(`/api/queries/${id}`, {
    responseType: 'text',
  });
  return data;
}
