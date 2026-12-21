import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/api/keys";
import { confirmPlan, generatePlan } from "@/api/planner";
import { suggestCourses } from "@/api/suggestions";
import { usePlannerStore } from "@/stores/plannerStore";
import type { GeneratePlanInput, PlannerDraft } from "@/types/types";

export function useGeneratePlan() {
  const setPreview = usePlannerStore((state) => state.setPreview);

  return useMutation({
    mutationFn: (input: GeneratePlanInput) => generatePlan(input),
    onSuccess: (result, variables) => {
      setPreview({
        generationId: result.generationId,
        draft: result.draft,
        jobTargetId: variables.jobTargetId,
      });
    },
  });
}

export function useConfirmPlan() {
  const queryClient = useQueryClient();
  const clearPreview = usePlannerStore((state) => state.clearPreview);

  return useMutation({
    mutationFn: (input: { generationId: string; draft: PlannerDraft }) =>
      confirmPlan(input),
    onSuccess: (result) => {
      clearPreview();
      void queryClient.invalidateQueries({ queryKey: queryKeys.courses });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.course(result.courseId),
      });
    },
  });
}

export function useSuggestCourses() {
  return useMutation({
    mutationFn: (input: { goal: string; weeklyHours?: number }) =>
      suggestCourses(input),
  });
}
