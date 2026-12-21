import { Navigate, Outlet } from "react-router-dom";
import { AppLoader } from "@/components/AppLoader";
import { useAuth } from "@/hooks/useAuth";

export function RequireAuth() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <AppLoader label="Checking your session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
