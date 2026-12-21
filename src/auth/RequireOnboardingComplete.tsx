import { Navigate, Outlet } from "react-router-dom";
import { AppLoader } from "@/components/AppLoader";
import { QueryError } from "@/components/QueryState";
import { useLearnerProfile } from "@/hooks/useLearner";

export function RequireOnboardingComplete() {
  const profile = useLearnerProfile();

  if (profile.isLoading) {
    return <AppLoader label="Preparing your workspace..." />;
  }

  if (profile.isError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <QueryError
          title="Could not load your profile"
          error={profile.error}
          onRetry={() => void profile.refetch()}
        />
      </div>
    );
  }

  if (!profile.data) {
    return <Navigate to="/onboarding" replace />;
  }

  return <Outlet />;
}
