import client from '../api/client';

export async function getAllUsers() {
  const { data } = await client.get('/api/users');
  return Array.isArray(data) ? data : [];
}