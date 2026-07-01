const BASE = 'https://api.themoviedb.org/3';
const KEY = process.env.TMDB_API_KEY || '';
// v4 read tokens are JWTs (three dot-separated segments). v3 keys are plain strings.
const isV4 = KEY.split('.').length === 3;

/** Call TMDB and return parsed JSON, or throw a tagged error on failure. */
export async function tmdb(path, params = {}) {
  const url = new URL(`${BASE}${path}`);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  }
  const headers = { Accept: 'application/json' };
  if (isV4) headers.Authorization = `Bearer ${KEY}`;
  else url.searchParams.set('api_key', KEY);

  const res = await fetch(url, { headers });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(body.status_message || 'Gagal mengambil data dari TMDB.');
    err.status = res.status;
    err.tmdb = true;
    throw err;
  }
  return body;
}
