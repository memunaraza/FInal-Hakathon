import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api, { setAccessToken } from "../services/api";
import { authAPI } from "../services/endpoints";
import { disconnectSocket } from "../services/socket";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tokenVersion, setTokenVersion] = useState(0);

  const applySession = useCallback((data) => {
    setAccessToken(data.accessToken);
    setUser(data.user);
    setTokenVersion((v) => v + 1);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await authAPI.me();
      setUser(data.user);
      return data.user;
    } catch {
      return null;
    }
  }, []);

  // Restore session on boot via httpOnly refresh cookie
  useEffect(() => {
    api
      .post("/auth/refresh")
      .then(({ data }) => applySession(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [applySession]);

  // Listen for forced logout (expired refresh token)
  useEffect(() => {
    const onLogout = () => {
      disconnectSocket();
      setAccessToken(null);
      setUser(null);
    };
    window.addEventListener("auth:logout", onLogout);
    return () => window.removeEventListener("auth:logout", onLogout);
  }, []);

  const login = async (email, password) => {
    const { data } = await authAPI.login({ email, password });
    applySession(data);
    return data.user;
  };

  const signup = async ({ name, email, password, role = "customer", inviteCode }) => {
    const payload = { name, email, password, role };
    if (role === "admin" && inviteCode) {
      payload.inviteCode = inviteCode;
    }
    const { data } = await authAPI.signup(payload);
    applySession(data);
    return data.user;
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } finally {
      disconnectSocket();
      setAccessToken(null);
      setUser(null);
    }
  };

  const updateWalletBalance = useCallback((balance) => {
    setUser((prev) => (prev ? { ...prev, walletBalance: balance } : prev));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        tokenVersion,
        login,
        signup,
        logout,
        refreshUser,
        updateWalletBalance,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
