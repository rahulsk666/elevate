import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { clearPostLoginNext, peekPostLoginNext } from "@/lib/postLogin";

export function PostLoginNavigate({ fallback }: { fallback: string }) {
  const [to] = useState(() => peekPostLoginNext() ?? fallback);

  useEffect(() => {
    clearPostLoginNext();
  }, []);

  return <Navigate to={to} replace />;
}
