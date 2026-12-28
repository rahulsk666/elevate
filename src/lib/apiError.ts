import axios from "axios";

type NestErrorBody = {
  message?: unknown;
  error?: unknown;
  code?: string;
  details?: unknown;
};

function asMessage(value: unknown): string | undefined {
  if (typeof value === "string" && value.trim()) {
    return value;
  }
  if (Array.isArray(value)) {
    const parts = value.filter(
      (item): item is string => typeof item === "string" && item.trim().length > 0
    );
    if (parts.length > 0) {
      return parts.join(" ");
    }
  }
  return undefined;
}

export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Try again."
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as NestErrorBody | undefined;
    const fromBody = asMessage(data?.message) ?? asMessage(data?.error);
    if (fromBody) {
      return fromBody;
    }
    if (error.code === "ECONNABORTED") {
      return "The request timed out. Try again.";
    }
    if (!error.response) {
      return "Could not reach the Elevate API.";
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

export function getApiErrorStatus(error: unknown): number | undefined {
  if (axios.isAxiosError(error)) {
    return error.response?.status;
  }
  return undefined;
}

export function getApiErrorCode(error: unknown): string | undefined {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as NestErrorBody | undefined;
    if (data && typeof data.code === "string") {
      return data.code;
    }
  }
  return undefined;
}

export function getApiErrorDetails(error: unknown): unknown {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as NestErrorBody | undefined;
    if (data) {
      return data.details;
    }
  }
  return undefined;
}

const AUTH_STATUS_FALLBACKS: Record<number, string> = {
  400: "Check the form, or this link is invalid or expired.",
  401: "Email/username or password is incorrect.",
  403: "Verify your email before logging in.",
  409: "That email or username is already taken.",
  429: "Too many attempts. Wait and try again.",
};

export function getAuthErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Try again."
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as NestErrorBody | undefined;
    const fromBody = asMessage(data?.message) ?? asMessage(data?.error);
    if (fromBody) {
      return fromBody;
    }

    const status = error.response?.status;
    if (status && AUTH_STATUS_FALLBACKS[status]) {
      return AUTH_STATUS_FALLBACKS[status];
    }
  }

  return getApiErrorMessage(error, fallback);
}
