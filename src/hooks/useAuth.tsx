import { useAuthStore } from "@/stores/authStore";

export function useAuth() {
  const user = useAuthStore((state) => state.user);
  const status = useAuthStore((state) => state.status);
  const loginWithGoogle = useAuthStore((state) => state.loginWithGoogle);
  const loginWithGithub = useAuthStore((state) => state.loginWithGithub);
  const loginWithPassword = useAuthStore((state) => state.loginWithPassword);
  const logout = useAuthStore((state) => state.logout);

  return {
    user,
    status,
    isAuthenticated: status === "authenticated",
    isLoading: status === "idle" || status === "loading",
    loginWithGoogle,
    loginWithGithub,
    loginWithPassword,
    logout,
  };
}
