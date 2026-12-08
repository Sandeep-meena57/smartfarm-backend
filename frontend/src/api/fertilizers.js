import client from './client';

export async function fetchFertilizers({ page = 0, size = 20, cropName = '' } = {}) {
  const trimmed = cropName.trim();
  if (trimmed) {
    const { data } = await client.get('/api/fertilizers/crop', {
      params: { cropName: trimmed, page, size },
    });
    return data;
  }
  const { data } = await client.get('/api/fertilizers', {
    params: { page, size },
  });
  return data;
}

export async function createFertilizer(payload) {
  const { data } = await client.post('/api/fertilizers', payload);
  return data;
}

export async function updateFertilizer(id, payload) {
  const { data } = await client.put(`/api/fertilizers/${id}`, payload);
  return data;
}

export async function deleteFertilizer(id) {
  const { data } = await client.delete(`/api/fertilizers/${id}`, {
    responseType: 'text',
  });
  return data;
}
