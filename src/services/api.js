const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

/**
 * Core request. Always resolves with { ok, status, message, data, errors };
 * never throws on HTTP errors, only translates network failure to ok:false.
 */
async function request(method, path, body) {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const payload = await response.json().catch(() => ({}));
    return {
      ok: response.ok && payload.success !== false,
      status: response.status,
      message: payload.message || (response.ok ? 'Berhasil.' : 'Terjadi kesalahan.'),
      data: payload.data ?? null,
      errors: payload.errors ?? null,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      message: 'Tidak dapat terhubung ke server. Pastikan backend berjalan.',
      data: null,
      errors: null,
    };
  }
}

export const get = (path) => request('GET', path);
export const post = (path, body) => request('POST', path, body ?? {});
export const del = (path) => request('DELETE', path);

/** Build a query string, skipping empty values. */
const qs = (params) => {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') s.set(k, String(v));
  }
  const str = s.toString();
  return str ? `?${str}` : '';
};

export const authApi = {
  register: (body) => post('/auth/register', body),
  login: (body) => post('/auth/login', body),
  forgotPassword: (body) => post('/auth/forgot-password', body),
  resetPassword: (body) => post('/auth/reset-password', body),
};

export const moviesApi = {
  popular: (page = 1) => get(`/movies/popular${qs({ page })}`),
  topRated: (page = 1) => get(`/movies/top-rated${qs({ page })}`),
  nowPlaying: (page = 1) => get(`/movies/now-playing${qs({ page })}`),
  search: (q, page = 1) => get(`/movies/search${qs({ q, page })}`),
  genres: () => get('/movies/genres'),
  discover: ({ genre, sort, year, page = 1 } = {}) =>
    get(`/movies/discover${qs({ genre, sort, year, page })}`),
  detail: (id) => get(`/movies/${id}`),
};

export const favoritesApi = {
  list: (userId) => get(`/favorites${qs({ userId })}`),
  add: (body) => post('/favorites', body),
  remove: (movieId, userId) => del(`/favorites/${movieId}${qs({ userId })}`),
};

export const reviewsApi = {
  forMovie: (movieId) => get(`/reviews${qs({ movieId })}`),
  forUser: (userId) => get(`/reviews${qs({ userId })}`),
  save: (body) => post('/reviews', body),
  remove: (movieId, userId) => del(`/reviews/${movieId}${qs({ userId })}`),
};
