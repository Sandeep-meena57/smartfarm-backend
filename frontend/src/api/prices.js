import client from './client';

export async function fetchMarketPrices({ page = 0, size = 20, cropName = '' } = {}) {
  const trimmed = cropName.trim();
  if (trimmed) {
    const { data } = await client.get('/api/market-prices/crop', {
      params: { cropName: trimmed, page, size },
    });
    return data;
  }
  const { data } = await client.get('/api/market-prices', {
    params: { page, size },
  });
  return data;
}

export async function addMarketPrice({ cropName, pricePerKg, date }) {
  const { data } = await client.post('/api/market-prices', {
    cropName,
    pricePerKg,
    date,
  });
  return data;
}

export async function updateMarketPrice(id, { cropName, pricePerKg, date }) {
  const { data } = await client.put(`/api/market-prices/${id}`, {
    cropName,
    pricePerKg,
    date,
  });
  return data;
}

export async function deleteMarketPrice(id) {
  const { data } = await client.delete(`/api/market-prices/${id}`, {
    responseType: 'text',
  });
  return data;
}
