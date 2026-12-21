import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8">
      <div className="flex w-full max-w-sm flex-col items-stretch">
        <Outlet />
      </div>
    </div>
  );
}
