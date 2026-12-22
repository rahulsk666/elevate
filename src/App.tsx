import { Route, Routes } from "react-router-dom";
import "./App.css";
import AppLayout from "./layouts/AppLayout";
import { Login } from "./pages/Login";
import { Signup } from "./pages/Signup";
import { VerifyEmail } from "./pages/VerifyEmail";
import { ForgotPassword } from "./pages/ForgotPassword";
import { ResetPassword } from "./pages/ResetPassword";
import AuthLayout from "./layouts/AuthLayout";
import Dashboard from "./pages/Dashboard";
import Landing from "./pages/Landing";
import { OAuthCallback } from "./pages/OAuthCallback";
import { RequireAuth } from "./auth/RequireAuth";
import { RequireOnboardingComplete } from "./auth/RequireOnboardingComplete";
import Courses from "./pages/Courses";
import CourseWorkspace from "./pages/CourseWorkspace";
import LessonView from "./pages/LessonView";
import Plan from "./pages/Plan";
import Career from "./pages/Career";
import Search from "./pages/Search";
import Tutor from "./pages/Tutor";
import Account from "./pages/Account";
import Onboarding from "./pages/Onboarding";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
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
        <Route path="/onboarding" element={<Onboarding />} />
        <Route element={<RequireOnboardingComplete />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/courses/:courseId" element={<CourseWorkspace />} />
            <Route path="/lessons/:lessonId" element={<LessonView />} />
            <Route path="/plan" element={<Plan />} />
            <Route path="/career" element={<Career />} />
            <Route path="/search" element={<Search />} />
            <Route path="/tutor" element={<Tutor />} />
            <Route path="/account" element={<Account />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
