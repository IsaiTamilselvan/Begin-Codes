import axios from 'axios';

const TOKEN_KEY = 'begincode.token';
const USER_KEY = 'begincode.user';

function stripTrailingSlash(s) {
  const str = String(s || '');
  return str.endsWith('/') ? str.slice(0, -1) : str;
}

export const BASE_URL = stripTrailingSlash(import.meta.env._API_BASE_URL || 'http://localhost:8080');

function safeGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // storage unavailable
  }
}

function safeRemove(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // storage unavailable
  }
}

export const sessionStore = {
  getToken: () => safeGet(TOKEN_KEY),
  setToken: (v) => safeSet(TOKEN_KEY, v),
  clearToken: () => safeRemove(TOKEN_KEY),
  getUser: () => safeGet(USER_KEY),
  setUser: (v) => safeSet(USER_KEY, v),
  clearUser: () => safeRemove(USER_KEY),
};

const client = axios.create({
  baseURL: BASE_URL,
});

client.interceptors.request.use((config) => {
  const token = safeGet(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let onUnauthorized = null;
let onForbidden = null;

export function registerSessionHandlers({ onUnauthorized: onU, onForbidden: onF }) {
  onUnauthorized = onU;
  onForbidden = onF;
}

client.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    if (status === 401) {
      safeRemove(TOKEN_KEY);
      safeRemove(USER_KEY);
      if (onUnauthorized) onUnauthorized();
    } else if (status === 403) {
      if (onForbidden) onForbidden();
    }
    return Promise.reject(err);
  }
);

export function getErrorMessage(err) {
  if (!err || !err.response) return 'Cannot reach server';
  const { data } = err.response;
  if (typeof data === 'string' && data.trim() !== '') return data.trim();
  if (data && typeof data === 'object') {
    if (data.message) return data.message;
    if (data.error && typeof data.error === 'string') return data.error;
  }
  if (err.response.status === 400) return 'Please check the form';
  return 'Something went wrong';
}

export default client;
