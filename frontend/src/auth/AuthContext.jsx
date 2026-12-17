import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authApi } from "../api/endpoints";
import { getStoredAuth, setStoredAuth } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => getStoredAuth());

  const saveSession = useCallback((authResponse) => {
    setStoredAuth(authResponse);
    setAuth(authResponse);
  }, []);

  const logout = useCallback(() => {
    setStoredAuth(null);
    setAuth(null);
  }, []);

  useEffect(() => {
    const handleExpired = () => logout();
    window.addEventListener("auth:expired", handleExpired);
    return () => window.removeEventListener("auth:expired", handleExpired);
  }, [logout]);

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    saveSession(data);
    return data;
  };

  const register = async (payload) => {
    const data = await authApi.register(payload);
    saveSession(data);
    return data;
  };

  const user = auth
    ? { email: auth.email, roles: auth.roles || [] }
    : null;

  return (
    <AuthContext.Provider
      value={{
        user,
        auth,
        isAuthenticated: Boolean(auth?.accessToken),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
