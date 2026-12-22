import api from "@/lib/axios";
import type { AuthResponse, OAuthProvider } from "@/types/types";

export type AuthMessageResponse = {
  message: string;
  email?: string;
};

export type SignupInput = {
  name: string;
  email: string;
  username: string;
  password: string;
};

export type PasswordLoginInput = {
  identifier: string;
  password: string;
};

export type SetPasswordInput = {
  password: string;
  currentPassword?: string;
};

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

export async function signup(
  input: SignupInput
): Promise<AuthMessageResponse> {
  const { data } = await api.post<AuthMessageResponse>("/auth/signup", input);
  return data;
}

export async function loginWithPassword(
  input: PasswordLoginInput
): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/login", input);
  return data;
}

export async function verifyEmail(token: string): Promise<AuthMessageResponse> {
  const { data } = await api.post<AuthMessageResponse>("/auth/verify-email", {
    token,
  });
  return data;
}

export async function resendVerification(
  email: string
): Promise<AuthMessageResponse> {
  const { data } = await api.post<AuthMessageResponse>(
    "/auth/resend-verification",
    { email }
  );
  return data;
}

export async function forgotPassword(
  email: string
): Promise<AuthMessageResponse> {
  const { data } = await api.post<AuthMessageResponse>("/auth/forgot-password", {
    email,
  });
  return data;
}

export async function resetPassword(
  token: string,
  password: string
): Promise<AuthMessageResponse> {
  const { data } = await api.post<AuthMessageResponse>("/auth/reset-password", {
    token,
    password,
  });
  return data;
}

export async function setPassword(
  input: SetPasswordInput
): Promise<AuthMessageResponse> {
  const { data } = await api.post<AuthMessageResponse>("/auth/password", input);
  return data;
}
