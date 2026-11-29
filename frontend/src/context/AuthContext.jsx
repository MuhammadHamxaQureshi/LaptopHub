import { useCallback, useEffect, useMemo, useState } from "react";
import { clearAccessToken, loginUser, setAccessToken } from "../service/api";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setTokenState] = useState(null);
  const [sessionExpired, setSessionExpired] = useState(false);

  useEffect(() => {
    function handleSessionExpired() {
      clearAccessToken();
      setTokenState(null);
      setUser(null);
      setSessionExpired(true);
    }

    window.addEventListener("laptophub:session-expired", handleSessionExpired);
    return () => window.removeEventListener("laptophub:session-expired", handleSessionExpired);
  }, []);

  const login = useCallback(async (credentials) => {
    const response = await loginUser(credentials);
    const { accessToken: token, user: authenticatedUser } = response.data.data;
    setAccessToken(token);
    setTokenState(token);
    setUser(authenticatedUser);
    setSessionExpired(false);
    return authenticatedUser;
  }, []);

  const logout = useCallback(() => {
    clearAccessToken();
    setTokenState(null);
    setUser(null);
    setSessionExpired(false);
  }, []);

  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
  }, []);

  const value = useMemo(() => ({
    user,
    accessToken,
    isAuthenticated: Boolean(user && accessToken),
    sessionExpired,
    login,
    logout,
    updateUser,
  }), [user, accessToken, sessionExpired, login, logout, updateUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
