// All backend calls use the Fetch API with async/await.
const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
const TOKEN_KEY = 'mr_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

async function request(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new Error('Cannot reach the server. Check that the backend is running.');
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }

  if (!res.ok) {
    // An expired or invalid token logs the user out everywhere
    if (res.status === 401 && token && !path.startsWith('/auth/login')) {
      setToken(null);
      window.dispatchEvent(new Event('mr:logout'));
    }
    const err = new Error(data?.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const authApi = {
  register: (body) => request('/auth/register', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  me: () => request('/auth/me'),
  update: (body) => request('/auth/me', { method: 'PUT', body }),
};

export const medApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null)).toString();
    return request(`/medicines${qs ? `?${qs}` : ''}`);
  },
  get: (id) => request(`/medicines/${id}`),
  create: (body) => request('/medicines', { method: 'POST', body }),
  update: (id, body) => request(`/medicines/${id}`, { method: 'PUT', body }),
  remove: (id) => request(`/medicines/${id}`, { method: 'DELETE' }),
  setStatus: (id, status) => request(`/medicines/${id}/status`, { method: 'PATCH', body: { status } }),
  stats: (days, to) => request(`/medicines/stats?days=${days}&to=${to}`),
};
