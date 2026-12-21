import api, { AI_TIMEOUT_MS } from "@/lib/axios";
import type { SuggestionResult } from "@/types/types";

export async function suggestCourses(input: {
  goal: string;
  weeklyHours?: number;
}): Promise<SuggestionResult> {
  const { data } = await api.post<SuggestionResult>(
    "/suggestions/courses",
    input,
    { timeout: AI_TIMEOUT_MS }
  );
  return data;
}
