import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api, { setAccessToken } from "../lib/api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while the session is restored on page load

  const applySession = useCallback((data) => {
    setAccessToken(data.accessToken);
    setUser(data.user);
    return data.user;
  }, []);

  // On page load: try to restore the session with the refresh cookie
  useEffect(() => {
    api
      .post("/auth/refresh")
      .then(({ data }) => applySession(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [applySession]);

  // If a token refresh fails anywhere in the app, log out locally
  useEffect(() => {
    const onLogout = () => setUser(null);
    window.addEventListener("auth:logout", onLogout);
    return () => window.removeEventListener("auth:logout", onLogout);
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    return applySession(data);
  };

  const signup = async (payload) => {
    const { data } = await api.post("/auth/signup", payload);
    return applySession(data);
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  };

  // e.g. after paying or topping up, to refresh the wallet balance
  const refreshUser = useCallback(async () => {
    const { data } = await api.get("/auth/me");
    setUser(data.user);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, refreshUser }}>{children}</AuthContext.Provider>
  );
}
