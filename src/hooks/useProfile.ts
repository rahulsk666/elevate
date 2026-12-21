import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/api/keys";
import { getProfile } from "@/api/user";
import { useAuthStore } from "@/stores/authStore";

export function useProfile() {
  const status = useAuthStore((state) => state.status);
  const applySession = useAuthStore((state) => state.applySession);
  const accessToken = useAuthStore((state) => state.accessToken);
  const refreshToken = useAuthStore((state) => state.refreshToken);

  const query = useQuery({
    queryKey: queryKeys.profile,
    queryFn: getProfile,
    enabled: status === "authenticated",
  });

  useEffect(() => {
    if (query.data && accessToken && refreshToken) {
      applySession(query.data, accessToken, refreshToken);
    }
  }, [query.data, accessToken, refreshToken, applySession]);

  return query;
}
