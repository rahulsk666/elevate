import LazyLoader from "@/components/lazy-loader";
import LoadingScreen from "@/components/LoadingScreen";
import { useAuthStore } from "@/store/auth.store";
import { Navigate, Outlet } from "react-router-dom";

export function PublicRoute() {
  const { user, isLoading } = useAuthStore((s) => ({
    user: s.user,
    isLoading: s.isLoading,
  }));

  if (isLoading) {
    return (
      <LazyLoader
        show={isLoading}
        delay={300}
        fallback={<LoadingScreen />}
      >
        <div />
      </LazyLoader>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
