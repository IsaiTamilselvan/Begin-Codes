import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import * as authService from '../services/authService';
import { sessionStore } from '../api/client';

const AuthContext = createContext(null);

function readStoredUser() {
  const raw = sessionStore.getUser();
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed && parsed.id && parsed.token ? parsed : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  useEffect(() => {
    if (user) {
      sessionStore.setToken(user.token);
      sessionStore.setUser(JSON.stringify(user));
    } else {
      sessionStore.clearToken();
      sessionStore.clearUser();
    }
  }, [user]);

  const login = useCallback(async (email, password) => {
    const data = await authService.login(email, password);
    const u = {
      token: data.token,
      id: Number(data.id),
      username: data.username,
      email: data.email,
      solvedProblems: data.solvedProblems,
      role: data.role,
    };
    setUser(u);
    return u;
  }, []);

  const refreshMe = useCallback(async () => {
    const me = await authService.getMe();
    setUser((prev) => {
      if (!prev) return prev;
      return { ...prev, username: me.username, email: me.email, solvedProblems: me.solvedProblems, role: me.role };
    });
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const isAdmin = !!user && user.role === 'ADMIN';

  return (
    <AuthContext.Provider value={{ user, isAdmin, login, logout, refreshMe }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
