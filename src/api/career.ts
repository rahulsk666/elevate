import api, { AI_TIMEOUT_MS } from "@/lib/axios";
import type { CareerTargetResult, CareerTargetSummary } from "@/types/types";

export async function createCareerTarget(input: {
  title: string;
  jdText?: string;
}): Promise<CareerTargetResult> {
  const { data } = await api.post<CareerTargetResult>("/career/targets", input, {
    timeout: AI_TIMEOUT_MS,
  });
  return data;
}

export async function listCareerTargets(): Promise<CareerTargetSummary[]> {
  const { data } = await api.get<CareerTargetSummary[]>("/career/targets");
  return data;
}

export async function getCareerTarget(id: string): Promise<CareerTargetResult> {
  const { data } = await api.get<CareerTargetResult>(`/career/targets/${id}`);
  return data;
}
