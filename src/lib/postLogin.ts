import { getLearnerProfile } from "@/api/learner";

const POST_LOGIN_NEXT_KEY = "elevate-post-login-next";

const SAFE_NEXT_PATHS = new Set([
  "/dashboard",
  "/courses",
  "/plan",
  "/career",
  "/search",
  "/tutor",
  "/account",
]);

export function safeNextPath(value: string | null | undefined): string | null {
  if (!value || !SAFE_NEXT_PATHS.has(value)) return null;
  return value;
}

export function rememberPostLoginNext(value: string | null | undefined) {
  const next = safeNextPath(value);
  if (!next) return;
  sessionStorage.setItem(POST_LOGIN_NEXT_KEY, next);
}

export function peekPostLoginNext(): string | null {
  try {
    return safeNextPath(sessionStorage.getItem(POST_LOGIN_NEXT_KEY));
  } catch {
    return null;
  }
}

export function clearPostLoginNext() {
  try {
    sessionStorage.removeItem(POST_LOGIN_NEXT_KEY);
  } catch {
    // Storage can be blocked. The fallback path still works.
  }
}

export function takePostLoginNext(): string | null {
  const next = peekPostLoginNext();
  if (!next) return null;
  clearPostLoginNext();
  return next;
}

export async function resolvePostLoginPath(): Promise<
  "/dashboard" | "/onboarding"
> {
  const profile = await getLearnerProfile();
  return profile ? "/dashboard" : "/onboarding";
}
