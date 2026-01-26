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
  const githubClientId = import.meta.env.VITE_GITHUB_CLIENT_ID;
  const githubRedirectUri = import.meta.env.VITE_GITHUB_REDIRECT_URI;
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const isAuthenticated = !!user;

  useEffect(() => {

    const code = new URLSearchParams(window.location.search).get("code");

    // If there is a 'code' in the URL, it means we just came back from GitHub
    if (code && !isAuthenticated && !isLoggingIn) {
      handleGithubCallback(code);
    }
    const token = localStorage.getItem("access_token");

    if (!token || !isTokenValid(token)) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    api.get(`/user/profile`).then((res) => {
      setUser(res.data);
    }).catch(() => {
      setUser(null);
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
    window.location.href = `https://github.com/login/oauth/authorize?client_id=${githubClientId}&redirect_uri=${githubRedirectUri}&scope=user:email`;
  };

  const handleGithubCallback = async (code: string) => {
    setIsLoggingIn(true);
    try {
      const res = await api.post("/auth/github/login", { code });
      setTokens(res.data.accessToken, res.data.refreshToken);
      setUser(res.data.user);

      // Clean the URL (remove the ?code=... from address bar)
      navigate("/dashboard", { replace: true });
    } catch (error) {
      console.error("Github login failed", error);
    } finally {
      setIsLoggingIn(false);
    }
  };
  const logout = async () => {
    try {
      await api.post("/auth/signout");
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      clearTokens();
      setUser(null);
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
