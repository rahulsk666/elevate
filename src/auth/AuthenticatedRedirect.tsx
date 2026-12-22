import { Navigate } from "react-router-dom";
import { AppLoader } from "@/components/AppLoader";
import { QueryError } from "@/components/QueryState";
import { useLearnerProfile } from "@/hooks/useLearner";

export function AuthenticatedRedirect() {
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

  return <Navigate to={profile.data ? "/dashboard" : "/onboarding"} replace />;
}
