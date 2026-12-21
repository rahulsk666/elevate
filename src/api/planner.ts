import api, { AI_TIMEOUT_MS } from "@/lib/axios";
import type {
  GeneratePlanInput,
  PlannerConfirmResult,
  PlannerDraft,
  PlannerGenerateResult,
} from "@/types/types";

export async function generatePlan(
  input: GeneratePlanInput
): Promise<PlannerGenerateResult> {
  const { data } = await api.post<PlannerGenerateResult>(
    "/planner/generate",
    input,
    { timeout: AI_TIMEOUT_MS }
  );
  return data;
}

export async function confirmPlan(input: {
  generationId: string;
  draft: PlannerDraft;
}): Promise<PlannerConfirmResult> {
  const { data } = await api.post<PlannerConfirmResult>(
    "/planner/confirm",
    input,
    { timeout: AI_TIMEOUT_MS }
  );
  return data;
}
