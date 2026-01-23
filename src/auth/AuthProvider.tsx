import { AuthContext } from "@/context/AuthContext";
import api from "@/lib/axios";
import { isTokenValid } from "@/lib/isTokenValid";
import type { AuthContextType } from "@/types/types";
import { useGoogleLogin } from "@react-oauth/google";
import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const apiUrl = import.meta.env.VITE_BACKEND_URL;
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token || !isTokenValid(token)) {
      setIsAuthenticated(false);
      setIsLoading(false);
      setUser(null);
      return;
    }
    setIsAuthenticated(true);

    api.get(`/user/profile`).then((res) => {
      setUser(res.data);
    }).catch(() => {
      setUser(null);
      setIsAuthenticated(false);
    }).finally(() => {
      setIsLoading(false);
    });
  }, []);

  const setTokens = (accessToken?: string, refreshToken?: string) => {
    accessToken && localStorage.setItem("access_token", accessToken);
    refreshToken && localStorage.setItem("refresh_token", refreshToken);
  };

  const clearTokens = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
  };

  const loginWithGoogle = useGoogleLogin({
    onSuccess: async (response) => {
      setIsLoggingIn(true);
      let code = response.code;
      try {
        const res = await api.post("/auth/google/login", { code });
        setTokens(res.data.accessToken, res.data.refreshToken);
        setUser(res.data.user);
        setIsLoggingIn(false);
        setIsAuthenticated(true);
        navigate("/dashboard", { replace: true });
      } catch (error) {
        setIsLoggingIn(false);
      }
    },
    onError: () => {
      setIsLoggingIn(false);
    },
    flow: "auth-code",
    scope: "openid email profile",
  });

  const loginWithGithub = () => {
    window.location.href = `${apiUrl}/auth/github/login`;
  };

  const logout = async () => {
    try {
      await api.post("/auth/signout");
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      clearTokens();
      setUser(null);
      setIsAuthenticated(false);
      navigate("/login", { replace: true });
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    isLoggingIn,
    loginWithGoogle,
    loginWithGithub,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
