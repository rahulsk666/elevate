import { create } from "zustand";
import {
  loginWithOAuthCode,
  loginWithPassword as loginWithPasswordRequest,
  signOut,
} from "@/api/auth";
import { getProfile } from "@/api/user";
import { queryClient } from "@/lib/queryClient";
import { queryKeys } from "@/api/keys";
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from "@/lib/tokens";
import {
  mapUser,
  type AuthStatus,
  type OAuthProvider,
  type User,
} from "@/types/types";

type AuthStore = {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  status: AuthStatus;
  applySession: (
    user: User,
    accessToken: string,
    refreshToken: string
  ) => void;
  clearSession: () => void;
  bootstrap: () => Promise<void>;
  loginWithGoogle: () => void;
  loginWithGithub: () => void;
  loginWithPassword: (identifier: string, password: string) => Promise<void>;
  completeOAuth: (provider: OAuthProvider, code: string) => Promise<void>;
  logout: () => Promise<void>;
};

function startOAuth(provider: OAuthProvider): void {
  if (provider === "google") {
    const params = new URLSearchParams({
      client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
      redirect_uri: import.meta.env.VITE_GOOGLE_REDIRECT_URI,
      response_type: "code",
      scope: "openid email profile",
    });
    window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    return;
  }

  const params = new URLSearchParams({
    client_id: import.meta.env.VITE_GITHUB_CLIENT_ID,
    redirect_uri: import.meta.env.VITE_GITHUB_REDIRECT_URI,
    scope: "read:user user:email",
  });
  window.location.href = `https://github.com/login/oauth/authorize?${params.toString()}`;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  accessToken: getAccessToken(),
  refreshToken: getRefreshToken(),
  status: "idle",

  applySession: (user, accessToken, refreshToken) => {
    setTokens(accessToken, refreshToken);
    set({
      user,
      accessToken,
      refreshToken,
      status: "authenticated",
    });
  },

  clearSession: () => {
    clearTokens();
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      status: "unauthenticated",
    });
  },

  bootstrap: async () => {
    const accessToken = getAccessToken();
    const refreshToken = getRefreshToken();

    if (!accessToken) {
      get().clearSession();
      return;
    }

    set({ status: "loading", accessToken, refreshToken });

    try {
      const user = await queryClient.fetchQuery({
        queryKey: queryKeys.profile,
        queryFn: getProfile,
      });
      set({
        user,
        accessToken: getAccessToken(),
        refreshToken: getRefreshToken(),
        status: "authenticated",
      });
    } catch {
      get().clearSession();
      queryClient.clear();
    }
  },

  loginWithGoogle: () => startOAuth("google"),
  loginWithGithub: () => startOAuth("github"),

  loginWithPassword: async (identifier, password) => {
    const data = await loginWithPasswordRequest({ identifier, password });
    const user = mapUser(data.user);
    get().applySession(user, data.accessToken, data.refreshToken);
    queryClient.setQueryData(queryKeys.profile, user);
  },

  completeOAuth: async (provider, code) => {
    set({ status: "loading" });
    const data = await loginWithOAuthCode(provider, code);
    const user = mapUser(data.user);
    get().applySession(user, data.accessToken, data.refreshToken);
    queryClient.setQueryData(queryKeys.profile, user);
  },

  logout: async () => {
    try {
      if (getAccessToken()) {
        await signOut();
      }
    } catch {
      // Clear local session even if the API call fails.
    } finally {
      get().clearSession();
      const { usePlannerStore } = await import("@/stores/plannerStore");
      const { useCareerStore } = await import("@/stores/careerStore");
      usePlannerStore.getState().clearPreview();
      useCareerStore.getState().clearTarget();
      queryClient.clear();
    }
  },
}));
