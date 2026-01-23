import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BookOpen } from "lucide-react";
import googleIcon from "../assets/google.svg";
import githubIcon from "../assets/github-mark.svg";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import LazyLoader from "@/components/lazy-loader";
import LoadingScreen from "@/components/LoadingScreen";



export function Login() {
  const { loginWithGithub, loginWithGoogle, isLoggingIn, isAuthenticated, isLoading } = useAuth();


  if (isLoading) {
    return (
      <LazyLoader
        show={isLoading}
        delay={400}
        fallback={<LoadingScreen />}
      >
        <div />
      </LazyLoader>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div>
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center">
              <BookOpen className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold font-fredoka">Elevate</span>
          </div>
        </div>
      </div>
      <Card className=" w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-center">Login to your account</CardTitle>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            className="w-full mb-4 p-1"
            onClick={() => loginWithGoogle()}
            disabled={isLoggingIn}
          >
            {isLoggingIn ? "Logging in..." : "Login with Google"}
            <img src={googleIcon} alt="Google Icon" className="w-6 h-6" />
          </Button>
          <Button
            variant="outline"
            className="w-full p-1"
            onClick={loginWithGithub}
            disabled={isLoggingIn}
          >
            Login with Github
            <img src={githubIcon} alt="Gitbub Icon" className="w-5 h-5" />
          </Button>
        </CardContent>
        <CardFooter>
          <div className="text-xs w-full">
            <div className="float-end">
              <span>Powered by</span>
              <span className="font-fredoka text-sm text-purple-700">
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
