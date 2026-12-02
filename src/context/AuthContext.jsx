import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true until Firebase restored the session
  const [error, setError] = useState(null);

  useEffect(() => authService.subscribe(
    (u) => { setUser(u); setLoading(false); },
    (e) => { setError(e.message); setLoading(false); },
  ), []);

  const run = useCallback(async (action) => {
    setError(null);
    try { return await action(); } catch (e) { setError(e.message); throw e; }
  }, []);

  const signup = useCallback(async (values) => {
    const created = await run(() => authService.signUp(values));
    setUser(created); // includes the display name that was set right after account creation
    return created;
  }, [run]);
  const login = useCallback((values) => run(() => authService.signIn(values)), [run]);
  const logout = useCallback(() => run(() => authService.signOut()), [run]);
  const updateName = useCallback(async (name) => {
    await run(() => authService.updateName(name));
    setUser((prev) => ({ ...prev, displayName: name.trim() }));
  }, [run]);
  const clearError = useCallback(() => setError(null), []);

  const value = useMemo(
    () => ({ user, loading, error, signup, login, logout, updateName, clearError }),
    [user, loading, error, signup, login, logout, updateName, clearError],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
