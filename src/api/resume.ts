import api, { AI_TIMEOUT_MS } from "@/lib/axios";
import type { ResumeParseResult } from "@/types/types";

export const RESUME_MAX_BYTES = 5 * 1024 * 1024;

export async function parseResume(file: File): Promise<ResumeParseResult> {
  const form = new FormData();
  form.append("file", file);
  const { data } = await api.post<ResumeParseResult>("/career/resume", form, {
    timeout: AI_TIMEOUT_MS,
  });
  return data;
}
