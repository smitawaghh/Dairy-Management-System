import { useCallback, useEffect, useMemo, useState } from 'react';
import * as authApi from '../api/authApi';
import { AUTH_EXPIRED_EVENT, getToken, setToken as persistToken } from '../api/axios';
import { AuthContext } from './AuthContextObject';

/* Replaces: src/context/AuthContext.jsx */

const USER_KEY = 'ks.auth.user';

function readStoredUser() {
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function persistUser(user) {
  try {
    if (user) window.localStorage.setItem(USER_KEY, JSON.stringify(user));
    else window.localStorage.removeItem(USER_KEY);
  } catch {
    /* storage unavailable — session stays in-memory only */
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (getToken() ? readStoredUser() : null));

  const login = useCallback(async (username, password) => {
    const { token, username: name, role } = await authApi.login(username, password);
    const nextUser = { username: name, role };
    persistToken(token);
    persistUser(nextUser);
    setUser(nextUser);
    return nextUser;
  }, []);

  const logout = useCallback(() => {
    persistToken(null);
    persistUser(null);
    setUser(null);
  }, []);

  // The axios interceptor clears the stored token itself (it has no access
  // to this context), then fires this event so the session actually ends —
  // otherwise `user` stays truthy and ProtectedRoute keeps rendering the
  // protected page while every request on it 401s.
  useEffect(() => {
    const onAuthExpired = () => {
      persistUser(null);
      setUser(null);
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, onAuthExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onAuthExpired);
  }, []);

  const value = useMemo(
    () => ({ user, isAuthenticated: !!user, login, logout }),
    [user, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
