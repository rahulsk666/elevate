import { create } from "zustand";
import api from "@/lib/axios";
import { isTokenValid } from "@/lib/isTokenValid";

type User = any;

type AuthState = {
  user: User | null;
  isLoading: boolean;
  isLoggingIn: boolean;

  initAuth: () => Promise<void>;
  finishSocialLogin: (provider: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  isLoggingIn: false,

  // 🔹 Runs once when app starts
  initAuth: async () => {
    const token = localStorage.getItem("access_token");

    if (!token || !isTokenValid(token)) {
      set({ user: null, isLoading: false });
      return;
    }

    try {
      const res = await api.get("/user/profile");
      set({ user: res.data });
    } catch {
      set({ user: null });
    } finally {
      set({ isLoading: false });
    }
  },

  finishSocialLogin: async (provider: string, code: string) => {
    set({ isLoggingIn: true });

    try {
      const res = await api.post(`/auth/${provider}/login`, { code });
      localStorage.setItem("access_token", res.data.accessToken);
      localStorage.setItem("refresh_token", res.data.refreshToken);
      set({ user: res.data.user });
    } finally {
      set({ isLoggingIn: false });
    }
  },

  // 🔹 Logout
  logout: async () => {
    try {
      await api.post("/auth/signout");
    } finally {
      localStorage.clear();
      set({ user: null });
      window.location.href = "/login";
    }
  },
}));
