import { Route, Routes } from "react-router-dom";
import "./App.css";
import AppLayout from "./layouts/AppLayout";
import { Login } from "./pages/Login";
import AuthLayout from "./layouts/AuthLayout";
import Dashboard from "./pages/Dashboard";
import Landing from "./pages/Landing";
import { OAuthCallback } from "./pages/OAuthCallback";
import { RequireAuth } from "./auth/RequireAuth";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
      </Route>
      <Route
        path="/auth/google/callback"
        element={<OAuthCallback provider="google" />}
      />
      <Route
        path="/auth/github/callback"
        element={<OAuthCallback provider="github" />}
      />
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
