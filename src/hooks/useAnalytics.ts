import { useQuery } from "@tanstack/react-query";
import { getDashboardAnalytics } from "@/api/analytics";
import { queryKeys } from "@/api/keys";
import { useAuthStore } from "@/stores/authStore";

export function useDashboardAnalytics() {
  const status = useAuthStore((state) => state.status);

  return useQuery({
    queryKey: queryKeys.analyticsDashboard,
    queryFn: getDashboardAnalytics,
    enabled: status === "authenticated",
  });
}
