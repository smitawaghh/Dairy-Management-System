import api from './axios';

/* Replaces: src/api/authApi.js */

/** @returns {Promise<{token, tokenType, username, role}>} */
export function login(username, password) {
  return api.post('/auth/login', { username, password }).then((res) => res.data);
}
