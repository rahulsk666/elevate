import api, { AI_TIMEOUT_MS } from "@/lib/axios";
import type { CareerTargetResult } from "@/types/types";

export async function createCareerTarget(input: {
  title: string;
  jdText?: string;
}): Promise<CareerTargetResult> {
  const { data } = await api.post<CareerTargetResult>("/career/targets", input, {
    timeout: AI_TIMEOUT_MS,
  });
  return data;
}
