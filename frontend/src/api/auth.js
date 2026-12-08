import client from './client';

export async function loginRequest({ email, password }) {
  const { data } = await client.post('/api/auth/login', { email, password });
  return data;
}

export async function registerRequest({ name, email, password, district, preferredLanguage }) {
  const payload = {
    name,
    email,
    password,
    preferredLanguage,
  };
  if (district) {
    payload.district = district;
  }
  const { data } = await client.post('/api/auth/register', payload);
  return data;
}

export async function fetchCurrentUser() {
  const { data } = await client.get('/api/users/me');
  return data;
}

export async function fetchDistricts() {
  const { data } = await client.get('/api/meta/districts');
  return data;
}

export async function updateProfileRequest(payload) {
  const { data } = await client.put('/api/users/me/profile', payload);
  return data;
}

export async function changePasswordRequest({ currentPassword, newPassword }) {
  const { data } = await client.post('/api/users/me/password', {
    currentPassword,
    newPassword,
  });
  return data;
}
