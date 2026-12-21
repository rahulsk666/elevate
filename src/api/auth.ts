import api from "@/lib/axios";
import type { AuthResponse, OAuthProvider } from "@/types/types";

export async function loginWithOAuthCode(
  provider: OAuthProvider,
  code: string
): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>(`/auth/${provider}/login`, {
    code,
  });
  return data;
}

export async function refreshSession(
  refreshToken: string
): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>(
    "/auth/refresh",
    {},
    {
      headers: {
        Authorization: `Bearer ${refreshToken}`,
      },
    }
  );
  return data;
}

export async function signOut(): Promise<void> {
  await api.post("/auth/signout");
}
