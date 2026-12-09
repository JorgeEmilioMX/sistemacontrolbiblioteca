import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { meRequest } from '../services/authService';
import { setUnauthorizedHandler } from '../utils/apiFetch';
import { clearSession, getStoredUser, getToken, saveSession } from '../utils/storage';

const AuthContext = createContext(null);

/** Proveedor global de autenticación, restauración de sesión y rol de usuario. */
export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /** Cierra la sesión actual y limpia el almacenamiento local. */
  const logout = useCallback(() => {
    clearSession();
    setToken(null);
    setUser(null);
  }, []);

  /** Inicia sesión guardando el JWT y los datos del usuario en memoria y almacenamiento. */
  const login = useCallback((newToken, newUser) => {
    saveSession(newToken, newUser);
    setToken(newToken);
    setUser(newUser);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);

    /** Restaura y valida la sesión existente contra /api/auth/me al montar la app. */
    const restoreSession = async () => {
      const savedToken = getToken();
      const savedUser = getStoredUser();

      if (!savedToken) {
        setLoading(false);
        return;
      }

      setToken(savedToken);
      if (savedUser) {
        setUser(savedUser);
      }

      try {
        const data = await meRequest();
        if (data?.user) {
          saveSession(savedToken, data.user);
          setUser(data.user);
        }
      } catch (err) {
        if (err.status === 401) {
          clearSession();
          setToken(null);
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, [logout]);

  const value = {
    token,
    user,
    loading,
    isAuthenticated: Boolean(token && user),
    isAdmin: user?.rol === 'ADMIN',
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Hook personalizado para consumir el contexto de autenticación. */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
}
