import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { verifyEmail, type AuthMessageResponse } from "@/api/auth";
import { getAuthErrorMessage } from "@/lib/apiError";

const verifyRequests = new Map<string, Promise<AuthMessageResponse>>();

function verifyEmailOnce(token: string): Promise<AuthMessageResponse> {
  const existing = verifyRequests.get(token);
  if (existing) {
    return existing;
  }

  const request = verifyEmail(token).catch((error: unknown) => {
    verifyRequests.delete(token);
    throw error;
  });
  verifyRequests.set(token, request);
  return request;
}

export function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";
  const [status, setStatus] = useState<"verifying" | "verified" | "error">(
    token ? "verifying" : "error"
  );
  const [message, setMessage] = useState(
    token ? "Verifying your email..." : "This verification link is missing a token."
  );

  useEffect(() => {
    if (!token) {
      return;
    }

    let cancelled = false;

    void verifyEmailOnce(token)
      .then((result) => {
        if (cancelled) return;
        setStatus("verified");
        setMessage(result.message || "Email verified");
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setStatus("error");
        setMessage(getAuthErrorMessage(error, "This link is invalid or expired."));
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <AuthScreen
      title={status === "verified" ? "Email verified" : "Verify your email"}
      footer={
        <Button asChild className="w-full">
          <Link to="/login">
            {status === "verified" ? "Continue to login" : "Back to login"}
          </Link>
        </Button>
      }
    >
      <p
        className={
          status === "error"
            ? "text-sm text-destructive"
            : "text-sm text-muted-foreground"
        }
      >
        {message}
      </p>
    </AuthScreen>
  );
}
