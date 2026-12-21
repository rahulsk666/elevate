import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/BrandLogo";
import { AppLoader } from "@/components/AppLoader";
import { useAuth } from "@/hooks/useAuth";

export default function NotFound() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <AppLoader label="Checking your session..." />;
  }

  const homeHref = isAuthenticated ? "/dashboard" : "/";
  const homeLabel = isAuthenticated ? "Go to dashboard" : "Back to home";

  return (
    <div className="min-h-screen bg-background px-4 py-8">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-lg flex-col items-center justify-center gap-8 text-center">
        <BrandLogo size="md" />
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium text-primary">404</p>
          <h1 className="text-2xl font-fredoka md:text-3xl">Page not found</h1>
          <p className="text-base text-muted-foreground md:text-lg">
            That URL is not part of Elevate. Check the address, or return to a
            page that exists.
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Button asChild className="w-full sm:w-auto">
            <Link to={homeHref}>{homeLabel}</Link>
          </Button>
          {isAuthenticated ? (
            <Button asChild variant="outline" className="w-full sm:w-auto">
              <Link to="/courses">My Courses</Link>
            </Button>
          ) : (
            <Button asChild variant="outline" className="w-full sm:w-auto">
              <Link to="/login">Sign in</Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
