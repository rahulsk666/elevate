import LazyLoader from "@/components/lazy-loader";
import LoadingScreen from "@/components/LoadingScreen";
import { useAuth } from "@/hooks/useAuth";
import { Navigate, Outlet } from "react-router-dom";

export function PublicRoute() {
  const { isAuthenticated, isLoading } = useAuth();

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

  return <Outlet />;
}
