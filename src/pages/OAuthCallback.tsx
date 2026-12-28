import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";
import type { OAuthProvider } from "@/types/types";
import { Button } from "@/components/ui/button";
import { AppLoader } from "@/components/AppLoader";
import { resolvePostLoginPath, takePostLoginNext } from "@/lib/postLogin";

const exchangedCodes = new Set<string>();

type OAuthCallbackProps = {
  provider: OAuthProvider;
};

export function OAuthCallback({ provider }: OAuthCallbackProps) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const completeOAuth = useAuthStore((state) => state.completeOAuth);
  const clearSession = useAuthStore((state) => state.clearSession);
  const [exchangeError, setExchangeError] = useState<string | null>(null);
  const [resolvingPath, setResolvingPath] = useState(false);

  const code = searchParams.get("code");
  const oauthError = searchParams.get("error");
  const paramError = oauthError
    ? "Login was cancelled or denied."
    : !code
      ? "Missing authorization code."
      : null;
  const error = paramError ?? exchangeError;

  useEffect(() => {
    if (oauthError || !code) {
      clearSession();
      return;
    }

    const exchangeKey = `${provider}:${code}`;
    if (exchangedCodes.has(exchangeKey)) {
      return;
    }
    exchangedCodes.add(exchangeKey);

    void completeOAuth(provider, code)
      .then(async () => {
        setResolvingPath(true);
        try {
          const path = await resolvePostLoginPath();
          const next = path === "/dashboard" ? takePostLoginNext() : null;
          navigate(next ?? path, { replace: true });
        } catch {
          navigate("/dashboard", { replace: true });
        }
      })
      .catch(() => {
        clearSession();
        setExchangeError("Could not complete login. Please try again.");
      });
  }, [clearSession, code, completeOAuth, navigate, oauthError, provider]);

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">{error}</p>
        <Button asChild>
          <Link to="/login">Back to login</Link>
        </Button>
      </div>
    );
  }

  return (
    <AppLoader
      label={resolvingPath ? "Preparing your workspace..." : ""}
    />
  );
}
