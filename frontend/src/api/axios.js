import axios from 'axios';

/* Replaces: src/api/axios.js
   Shared client for every api/*.js module. Base URL comes from Vite env so
   dev/staging/prod can point at different backends without a code change —
   set VITE_API_BASE_URL in .env.local (defaults to the local Spring Boot port). */

const TOKEN_KEY = 'ks.auth.token';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

export function getToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage unavailable — session stays in-memory only */
  }
}

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Fired whenever a request comes back 401 (missing/expired/invalid JWT), so
 *  AuthContext — which this module can't import directly without a circular
 *  dependency — can clear the stale `user` it's holding in React state and
 *  the page can redirect to /login instead of sitting on a "logged in" view
 *  that 401s on every subsequent call. */
export const AUTH_EXPIRED_EVENT = 'ks:auth-expired';

// Backend's ApiError shape: { timestamp, status, error, message, validationErrors }.
// Normalized here so every page can read `error.message` / `error.fieldErrors`
// without knowing whether the failure was network, validation, or server-side.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const body = error.response?.data;

    if (status === 401) {
      setToken(null);
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }

    return Promise.reject({
      status: status ?? 0,
      message: body?.message || error.message || 'Something went wrong. Please try again.',
      fieldErrors: body?.validationErrors || null,
      raw: error,
    });
  },
);

export default api;
