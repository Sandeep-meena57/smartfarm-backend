import client from './client';

export async function fetchMyCrops() {
  const { data } = await client.get('/api/user-crops');
  return Array.isArray(data) ? data : [];
}

export async function addUserCrop({ cropId, areaInAcres, sowingDate, notes }) {
  const params = {
    cropId,
    areaInAcres,
    sowingDate,
  };
  if (notes && notes.trim()) {
    params.notes = notes.trim();
  }
  const { data } = await client.post('/api/user-crops', null, { params });
  return data;
}

export async function deleteUserCrop(id) {
  const { data } = await client.delete(`/api/user-crops/${id}`, {
    responseType: 'text',
  });
  return data;
}

export async function fetchCatalogCrops() {
  const { data } = await client.get('/api/crops', {
    params: { size: 100 },
  });
  return Array.isArray(data?.content) ? data.content : [];
}

export async function fetchAdminCrops(page = 0, size = 20) {
  const { data } = await client.get('/api/crops', {
    params: { page, size },
  });
  return data;
}

export async function createCrop(payload) {
  const { data } = await client.post('/api/crops', payload);
  return data;
}

export async function updateCrop(id, payload) {
  const { data } = await client.put(`/api/crops/${id}`, payload);
  return data;
}

export async function deleteCrop(id) {
  await client.delete(`/api/crops/${id}`);
}
