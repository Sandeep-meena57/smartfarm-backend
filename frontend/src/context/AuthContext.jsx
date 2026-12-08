import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  fetchCurrentUser,
  loginRequest,
  registerRequest,
} from '../api/auth';
import {
  setUnauthorizedHandler,
  TOKEN_STORAGE_KEY,
} from '../api/client';
import { clearAllTodayCaches } from '../api/todayCache';
import { LANG_STORAGE_KEY, setAppLanguage } from '../i18n';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));
  const [sessionError, setSessionError] = useState(null);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    clearAllTodayCaches();
    setToken(null);
    setUser(null);
    setSessionError(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(clearSession);
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  const loadCurrentUser = useCallback(async () => {
    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!storedToken) {
      setUser(null);
      setLoading(false);
      return null;
    }

    setLoading(true);
    setSessionError(null);
    try {
      const me = await fetchCurrentUser();
      setUser(me);
      if (!localStorage.getItem(LANG_STORAGE_KEY) && me?.preferredLanguage) {
        await setAppLanguage(me.preferredLanguage);
      }
      return me;
    } catch (error) {
      if (error.response?.status === 401) {
        clearSession();
      } else {
        setSessionError(error);
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    if (token && !user) {
      loadCurrentUser();
    } else if (!token) {
      setLoading(false);
    }
  }, [token, user, loadCurrentUser]);

  const login = async ({ email, password }) => {
    const authData = await loginRequest({ email, password });
    localStorage.setItem(TOKEN_STORAGE_KEY, authData.token);
    setToken(authData.token);

    const me = await fetchCurrentUser();
    setUser(me);
    if (me?.preferredLanguage === 'en' || me?.preferredLanguage === 'hi') {
      await setAppLanguage(me.preferredLanguage);
    }
    return me;
  };

  const register = async (formValues) => {
    const authData = await registerRequest(formValues);
    localStorage.setItem(TOKEN_STORAGE_KEY, authData.token);
    setToken(authData.token);

    const me = await fetchCurrentUser();
    setUser(me);
    if (me?.preferredLanguage === 'en' || me?.preferredLanguage === 'hi') {
      await setAppLanguage(me.preferredLanguage);
    }
    return me;
  };

  const logout = () => {
    clearSession();
  };

  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        sessionError,
        retryLoadUser: loadCurrentUser,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
