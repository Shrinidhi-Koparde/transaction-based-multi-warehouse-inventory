import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isDemoMode } from '../config/env';
import { DEMO_USERS } from '../data/demoData';
import { setUnauthorizedHandler } from '../services/api';
import { authService } from '../services/authService';
import { hasPermission, normalizeRole } from '../utils/roles';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Clear local state regardless of network failure
    }
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
    });

    let active = true;
    async function restoreSession() {
      try {
        const current = await authService.getCurrentUser();
        if (active && current) {
          setUser({ ...current, role: normalizeRole(current.role) || current.role });
        } else if (active && isDemoMode()) {
          // Default demo entry as Admin so reviewer lands directly on a working workspace
          const defaultDemo = DEMO_USERS[0];
          authService.persistDemoUser(defaultDemo);
          setUser(defaultDemo);
        }
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setInitializing(false);
      }
    }

    restoreSession();
    return () => {
      active = false;
      setUnauthorizedHandler(null);
    };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const res = await authService.login({ email, password });
    const normalizedUser = {
      ...res.user,
      role: normalizeRole(res.user?.role) || res.user?.role,
    };
    setUser(normalizedUser);
    return normalizedUser;
  }, []);

  const switchDemoRole = useCallback((role) => {
    if (!isDemoMode()) return;
    const target = DEMO_USERS.find((u) => u.role === role);
    if (target) {
      authService.persistDemoUser(target);
      setUser(target);
    }
  }, []);

  const can = useCallback(
    (permissionKey) => {
      if (!user) return false;
      return hasPermission(user.role, permissionKey);
    },
    [user]
  );

  const value = useMemo(
    () => ({
      user,
      initializing,
      isAuthenticated: Boolean(user),
      isDemo: isDemoMode(),
      login,
      logout,
      can,
      switchDemoRole,
    }),
    [user, initializing, login, logout, can, switchDemoRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside an AuthProvider.');
  return ctx;
}
