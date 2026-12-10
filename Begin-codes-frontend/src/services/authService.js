import client from '../api/client';

export async function register(username, email, password) {
  const { data } = await client.post('/api/users/register', { username, email, password });
  return data;
}

export async function login(email, password) {
  const { data } = await client.post('/api/users/login', { email, password });
  return data;
}

export async function getMe() {
  const { data } = await client.get('/api/users/me');
  return data;
}