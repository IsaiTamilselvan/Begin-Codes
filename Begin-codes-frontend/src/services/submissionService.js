import client from '../api/client';

export async function submitSolution({ problemId, code, language }) {
  const { data } = await client.post(
    '/submission/submission',
    { problemId, code, language },
    { timeout: 60000 }
  );
  return data;
}

export async function runSolution({ problemId, code, language }) {
  const { data } = await client.post(
    '/submission/run',
    { problemId, code, language },
    { timeout: 60000 }
  );
  return data;
}

export async function getMySubmissions() {
  const { data } = await client.get('/submission/me');
  return (Array.isArray(data) ? data : []).map((s) => ({ ...s, id: Number(s.id) }));
}

export async function getAllSubmissions() {
  const { data } = await client.get('/submission/submission');
  return (Array.isArray(data) ? data : []).map((s) => ({ ...s, id: Number(s.id) }));
}