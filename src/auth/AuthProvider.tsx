import { AuthContext } from "@/context/AuthContext";
import api from "@/lib/axios";
import type { AuthContextType } from "@/types/types";
import { useEffect, useState, type ReactNode } from "react";

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const apiUrl = import.meta.env.VITE_API_URL;
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get("/user/profile");
        setUser(res.data.user);
      } catch (err) {
        console.log(err);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, []);

  const loginWithGoogle = () => {
    window.location.href = `${apiUrl}/auth/google/login`;
  };

  const loginWithGithub = () => {
    window.location.href = `${apiUrl}/auth/github/login`;
  };

  const logout = async () => {
    await api.post("/auth/signout");
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    loginWithGoogle,
    loginWithGithub,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
