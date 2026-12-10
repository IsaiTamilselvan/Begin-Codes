import client from '../api/client';

export async function getProblems() {
  const { data } = await client.get('/problem/getall');
  return (Array.isArray(data) ? data : []).map((p) => ({ ...p, id: Number(p.id) }));
}

export async function getProblem(id) {
  const { data } = await client.get(`/problem/${id}`);
  return { ...data, id: Number(data.id) };
}

export async function getTemplates(id) {
  const { data } = await client.get(`/problem/${id}/template`);
  return data || {};
}

export async function createProblem(problem) {
  const { data } = await client.post('/problem/upload', problem);
  return data;
}

export async function updateProblem(id, problem) {
  const { data } = await client.put(`/problem/${id}`, problem);
  return data;
}

export async function deleteProblem(id) {
  const { data } = await client.delete(`/problem/${id}`);
  return data;
}