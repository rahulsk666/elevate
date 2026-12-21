import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import googleIcon from "../assets/google.svg";
import githubIcon from "../assets/github-mark.svg";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import { AppLoader } from "@/components/AppLoader";
import { QueryError } from "@/components/QueryState";
import { useLearnerProfile } from "@/hooks/useLearner";
import { BrandLogo } from "@/components/BrandLogo";

function AuthenticatedRedirect() {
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

export function Login() {
  const { loginWithGithub, loginWithGoogle, isAuthenticated, isLoading } =
    useAuth();

  if (isLoading) {
    return <AppLoader label="Checking your session..." />;
  }

  if (isAuthenticated) {
    return <AuthenticatedRedirect />;
  }

  return (
    <div className="flex w-full flex-col items-center gap-8">
      <BrandLogo size="md" />
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-center">Login to your account</CardTitle>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            className="w-full mb-4 p-1"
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
        </CardContent>
        <CardFooter>
          <div className="text-xs w-full">
            <div className="float-end">
              <span>Powered by</span>
              <span className="font-fredoka text-sm text-primary">
                {" "}
                Picominds
              </span>
            </div>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
