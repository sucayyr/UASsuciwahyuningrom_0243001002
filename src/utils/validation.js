// Shared client-side field validators. Each returns an error message or ''.
// Mirrors the backend rules in backend/server.js so users get instant feedback.

export const rules = {
  username(value) {
    if (!value) return 'Username wajib diisi.';
    if (value.length < 3) return 'Username minimal 3 karakter.';
    if (/\d/.test(value)) return 'Username tidak boleh mengandung angka.';
    return '';
  },
  email(value) {
    if (!value) return 'Email wajib diisi.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Format email tidak valid.';
    return '';
  },
  password(value) {
    if (!value) return 'Password wajib diisi.';
    if (value.length < 8) return 'Password minimal 8 karakter.';
    if (!/[A-Z]/.test(value)) return 'Password harus mengandung huruf kapital.';
    if (!/\d/.test(value)) return 'Password harus mengandung angka.';
    return '';
  },
  confirm(value, original) {
    if (!value) return 'Konfirmasi password wajib diisi.';
    if (value !== original) return 'Konfirmasi password tidak cocok.';
    return '';
  },
};

/**
 * Validate a set of fields against `rules`.
 * @param {Record<string, () => string>} checks map of field -> validator thunk
 * @returns {{ valid: boolean, errors: Record<string,string> }}
 */
export function validate(checks) {
  const errors = {};
  for (const [field, check] of Object.entries(checks)) {
    const message = check();
    if (message) errors[field] = message;
  }
  return { valid: Object.keys(errors).length === 0, errors };
}
