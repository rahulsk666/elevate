import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import googleIcon from "../assets/google.svg";
import githubIcon from "../assets/github-mark.svg";
import { useAuth } from "@/hooks/useAuth";
import { AppLoader } from "@/components/AppLoader";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { AuthenticatedRedirect } from "@/auth/AuthenticatedRedirect";
import { resendVerification } from "@/api/auth";
import { useResendCooldown } from "@/hooks/useResendCooldown";
import { getApiErrorStatus, getAuthErrorMessage } from "@/lib/apiError";
import { looksLikeEmail, normalizeEmail } from "@/lib/authForm";

export function Login() {
  const {
    loginWithGithub,
    loginWithGoogle,
    loginWithPassword,
    isAuthenticated,
    isLoading,
  } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [loginUsedEmail, setLoginUsedEmail] = useState(false);
  const [resendEmail, setResendEmail] = useState("");
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const resendCooldown = useResendCooldown();

  if (isLoading) {
    return <AppLoader label="Checking your session..." />;
  }

  if (isAuthenticated) {
    return <AuthenticatedRedirect />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setResendMessage(null);
    setNeedsVerification(false);
    setLoginUsedEmail(false);
    setResendEmail("");
    setSubmitting(true);

    try {
      await loginWithPassword(identifier.trim(), password);
    } catch (submitError) {
      const status = getApiErrorStatus(submitError);
      setError(getAuthErrorMessage(submitError));
      if (status === 403) {
        const usedEmail = looksLikeEmail(identifier);
        setNeedsVerification(true);
        setLoginUsedEmail(usedEmail);
        setResendEmail(usedEmail ? normalizeEmail(identifier) : "");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    const email = normalizeEmail(loginUsedEmail ? identifier : resendEmail);
    if (!needsVerification || resendCooldown.coolingDown) {
      return;
    }
    if (!looksLikeEmail(email)) {
      setError("Enter the account email to resend the verification link.");
      return;
    }

    resendCooldown.start();
    setError(null);
    setResendMessage(null);
    setResending(true);
    try {
      const result = await resendVerification(email);
      setResendMessage(result.message);
    } catch (resendError) {
      setError(getAuthErrorMessage(resendError));
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthScreen
      title="Login to your account"
      footer={
        <p className="text-center text-sm text-muted-foreground">
          Need an account?{" "}
          <Link to="/signup" className="text-primary underline-offset-4 hover:underline">
            Sign up
          </Link>
        </p>
      }
    >
      <form className="flex flex-col gap-3" onSubmit={(event) => void handleSubmit(event)}>
        <div className="flex flex-col gap-2">
          <Label htmlFor="identifier">Email or username</Label>
          <Input
            id="identifier"
            autoComplete="username"
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="password">Password</Label>
            <Link
              to="/forgot-password"
              className="text-xs text-primary underline-offset-4 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={8}
          />
        </div>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      {needsVerification ? (
        <div className="flex flex-col gap-2">
          {loginUsedEmail ? null : (
            <div className="flex flex-col gap-2">
              <Label htmlFor="resend-email">Email</Label>
              <Input
                id="resend-email"
                type="email"
                autoComplete="email"
                value={resendEmail}
                onChange={(event) => setResendEmail(event.target.value)}
                required
              />
            </div>
          )}
          <Button
            type="button"
            variant="outline"
            disabled={resending || resendCooldown.coolingDown}
            onClick={() => void handleResend()}
          >
            {resending
              ? "Sending..."
              : resendCooldown.coolingDown
                ? `Resend in ${resendCooldown.remaining}s`
                : "Resend verification email"}
          </Button>
          {resendMessage ? (
            <p className="text-sm text-muted-foreground">{resendMessage}</p>
          ) : null}
        </div>
      ) : null}

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <div className="h-px flex-1 bg-border" />
        <span>or</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <Button
        variant="outline"
        className="w-full p-1"
        onClick={loginWithGoogle}
      >
        Login with Google
        <img src={googleIcon} alt="Google Icon" className="w-6 h-6" />
      </Button>
      <Button
        variant="outline"
        className="w-full p-1"
        onClick={loginWithGithub}
      >
        Login with Github
        <img src={githubIcon} alt="Gitbub Icon" className="w-5 h-5" />
      </Button>
    </AuthScreen>
  );
}
