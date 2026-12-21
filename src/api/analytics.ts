import api from "@/lib/axios";
import type { DashboardAnalytics } from "@/types/types";

export async function getDashboardAnalytics(): Promise<DashboardAnalytics> {
  const { data } = await api.get<DashboardAnalytics>("/analytics/dashboard");
  return data;
}
