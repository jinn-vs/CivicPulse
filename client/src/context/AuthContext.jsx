// FILE:    civic_pulse/client/src/context/AuthContext.jsx
// MODULE:  Auth and Users
// OWNER:   Member 2
// PURPOSE: Remembers the logged-in user for the whole app. Any component can
//          read the user or call login()/logout() with the useAuth() hook.

import { createContext, useContext, useEffect, useState } from 'react';
import api, { TOKEN_KEY } from '../api/client';
import { fetchMe } from '../api/auth';

const AuthContext = createContext(null);

// The backend sometimes sends the user with "_id" (full document) and sometimes
// with "id" (profile shape). We make sure "id" always exists so the rest of the
// app can rely on user.id everywhere.
function normalizeUser(u) {
  if (!u) {
    return u;
  }
  return { ...u, id: u.id || (u._id ? String(u._id) : undefined) };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // "loading" is true while we check, on first load, if a saved token is still valid.
  const [loading, setLoading] = useState(true);

  useEffect(function () {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setLoading(false);
      return;
    }
    // We have a saved token. Ask the backend who it belongs to.
    fetchMe()
      .then(function (me) {
        setUser(normalizeUser(me));
      })
      .catch(function () {
        // Token is invalid or expired: forget it.
        localStorage.removeItem(TOKEN_KEY);
      })
      .finally(function () {
        setLoading(false);
      });
  }, []);

  // Called after a successful login or register.
  function login(token, userData) {
    localStorage.setItem(TOKEN_KEY, token);
    setUser(normalizeUser(userData));
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }

  // Lets other parts of the app update the stored user (e.g. after editing a profile).
  function updateUser(userData) {
    setUser(normalizeUser(userData));
  }

  const value = { user, loading, login, logout, updateUser };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Small helper so pages can write: const { user } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}

// Expose api in case a quick call is needed; most pages import from ../api/*.
export { api };
