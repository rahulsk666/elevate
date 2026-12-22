export const USERNAME_PATTERN = /^[a-z0-9_]{3,32}$/;

export function normalizeUsername(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function validateUsername(value: string): string | null {
  const username = normalizeUsername(value);
  if (!USERNAME_PATTERN.test(username)) {
    return "Username must be 3-32 characters using letters, numbers, or underscores.";
  }
  return null;
}

export function validatePassword(value: string): string | null {
  if (value.length < 8 || value.length > 128) {
    return "Password must be 8-128 characters.";
  }
  return null;
}

export function looksLikeEmail(value: string): boolean {
  return value.includes("@");
}
