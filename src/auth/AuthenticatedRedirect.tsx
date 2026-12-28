import { Navigate, useSearchParams } from "react-router-dom";
import { AppLoader } from "@/components/AppLoader";
import { QueryError } from "@/components/QueryState";
import { PostLoginNavigate } from "@/auth/PostLoginNavigate";
import { useLearnerProfile } from "@/hooks/useLearner";
import { rememberPostLoginNext } from "@/lib/postLogin";

export function AuthenticatedRedirect() {
  const [searchParams] = useSearchParams();
  rememberPostLoginNext(searchParams.get("next"));
  const profile = useLearnerProfile();

  if (profile.isLoading) {
    return <AppLoader label="Preparing your workspace..." />;
  }

  if (profile.isError) {
    return (
      <QueryError
        title="Could not load your profile"
        error={profile.error}
        onRetry={() => void profile.refetch()}
      />
    );
  }

  if (profile.data) {
    return <PostLoginNavigate fallback="/dashboard" />;
  }

  return <Navigate to="/onboarding" replace />;
}
