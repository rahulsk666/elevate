import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AppLoader } from "@/components/AppLoader";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { AuthenticatedRedirect } from "@/auth/AuthenticatedRedirect";
import { resendVerification, signup } from "@/api/auth";
import { useResendCooldown } from "@/hooks/useResendCooldown";
import { useAuth } from "@/hooks/useAuth";
import { getAuthErrorMessage } from "@/lib/apiError";
import {
  normalizeEmail,
  normalizeUsername,
  validatePassword,
  validateUsername,
} from "@/lib/authForm";

export function Signup() {
  const { isAuthenticated, isLoading } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdEmail, setCreatedEmail] = useState<string | null>(null);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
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

    const usernameError = validateUsername(username);
    if (usernameError) {
      setError(usernameError);
      return;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await signup({
        name: name.trim(),
        email: normalizeEmail(email),
        username: normalizeUsername(username),
        password,
      });
      setCreatedEmail(result.email ?? normalizeEmail(email));
    } catch (submitError) {
      setError(getAuthErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!createdEmail || resendCooldown.coolingDown) return;
    resendCooldown.start();
    setResendMessage(null);
    setResending(true);
    try {
      const result = await resendVerification(createdEmail);
      setResendMessage(result.message);
    } catch (resendError) {
      setError(getAuthErrorMessage(resendError));
    } finally {
      setResending(false);
    }
  };

  if (createdEmail) {
    return (
      <AuthScreen
        title="Check your email"
        description="Verify your account before logging in with a password."
        footer={
          <p className="text-center text-sm text-muted-foreground">
            Already verified?{" "}
            <Link to="/login" className="text-primary underline-offset-4 hover:underline">
              Sign in
            </Link>
          </p>
        }
      >
        <p className="text-sm text-muted-foreground">
          We sent a verification link to {createdEmail}.
        </p>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        {resendMessage ? (
          <p className="text-sm text-muted-foreground">{resendMessage}</p>
        ) : null}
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
      </AuthScreen>
    );
  }

  return (
    <AuthScreen
      title="Create your account"
      footer={
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link to="/login" className="text-primary underline-offset-4 hover:underline">
            Sign in
          </Link>
        </p>
      }
    >
      <form className="flex flex-col gap-3" onSubmit={(event) => void handleSubmit(event)}>
        <div className="flex flex-col gap-2">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            maxLength={80}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="username">Username</Label>
          <Input
            id="username"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
            minLength={3}
            maxLength={32}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={8}
            maxLength={128}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="confirm-password">Confirm password</Label>
          <Input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
            minLength={8}
            maxLength={128}
          />
        </div>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthScreen>
  );
}
