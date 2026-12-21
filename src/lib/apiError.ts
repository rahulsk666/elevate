import axios from "axios";

type NestErrorBody = {
  message?: unknown;
  error?: unknown;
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
