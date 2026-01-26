import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "@/store/auth.store";
import LoadingScreen from "@/components/LoadingScreen";

export function PrivateRoute() {
    const isLoading = useAuthStore((s) => s.isLoading);
    const user = useAuthStore((s) => s.user);

    if (isLoading) return <LoadingScreen />;

    if (!user) return <Navigate to="/login" replace />;

    return <Outlet />;
}