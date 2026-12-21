export type User = {
  id: string;
  name?: string;
  email?: string;
  avatarUrl?: string;
  bio?: string;
};

export type CourseStatus = "draft" | "published" | "archived";

export type Course = {
  id: string;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  createdBy: string;
  thumbnailUrl?: string | null;
  status: CourseStatus;
  createdAt: string;
  updatedAt: string;
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

export type AuthResponse = AuthTokens & {
  user: unknown;
};

export type OAuthProvider = "google" | "github";

export type AuthStatus =
  | "idle"
  | "loading"
  | "authenticated"
  | "unauthenticated";

type RawUser = {
  id?: unknown;
  name?: unknown;
  email?: unknown;
  bio?: unknown;
  avatarUrl?: unknown;
  avatar_url?: unknown;
};

function asOptionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

export function mapUser(raw: unknown): User {
  const user = (raw ?? {}) as RawUser;

  return {
    id: String(user.id ?? ""),
    name: asOptionalString(user.name),
    email: asOptionalString(user.email),
    avatarUrl: asOptionalString(user.avatarUrl) ?? asOptionalString(user.avatar_url),
    bio: asOptionalString(user.bio),
  };
}
