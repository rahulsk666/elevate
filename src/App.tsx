import { Route, Routes } from "react-router-dom";
import "./App.css";
import AppLayout from "./components/layouts/AppLayout";
import { Login } from "./pages/Login";
import AuthLayout from "./components/layouts/AuthLayout";
import Dashboard from "./pages/Dashboard";
import Landing from "./pages/Landing";
import { PrivateRoute } from "./routes/PrivateRoute";
import { useAuthStore } from "./store/auth.store";
import { useEffect } from "react";
import GithubCallback from "./auth/GithubCallback";
import GoogleCallback from "./auth/GoogleCallback";
import NotFound from "./pages/NotFound";

function App() {
  const initAuth = useAuthStore((s) => s.initAuth);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/auth/github/callback" element={<GithubCallback />} />
        <Route path="/auth/google/callback" element={<GoogleCallback />} />
      </Route>
      <Route element={<PrivateRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
