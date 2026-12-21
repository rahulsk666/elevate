import api, { AI_TIMEOUT_MS } from "@/lib/axios";
import type { TutorAnswer } from "@/types/types";

export async function askTutor(question: string): Promise<TutorAnswer> {
  const { data } = await api.post<TutorAnswer>(
    "/tutor/ask",
    { question },
    { timeout: AI_TIMEOUT_MS }
  );
  return data;
}
