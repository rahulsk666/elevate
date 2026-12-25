import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createCareerTarget,
  getCareerTarget,
  listCareerTargets,
} from "@/api/career";
import { queryKeys } from "@/api/keys";
import { getApiErrorMessage } from "@/lib/apiError";
import { useAuthStore } from "@/stores/authStore";
import { useCareerStore } from "@/stores/careerStore";

export function useCareerTargets() {
  const status = useAuthStore((state) => state.status);

  return useQuery({
    queryKey: queryKeys.careerTargets,
    queryFn: listCareerTargets,
    enabled: status === "authenticated",
  });
}

export function useCreateCareerTarget() {
  const queryClient = useQueryClient();
  const setTarget = useCareerStore((state) => state.setTarget);

  return useMutation({
    mutationFn: (input: { title: string; jdText?: string }) =>
      createCareerTarget(input),
    onSuccess: (result) => {
      setTarget(result);
      void queryClient.invalidateQueries({ queryKey: queryKeys.careerTargets });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.careerTarget(result.jobTargetId),
      });
      toast.success("Gap report ready");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not analyze target."));
    },
  });
}

export function useOpenCareerTarget() {
  const queryClient = useQueryClient();
  const setTarget = useCareerStore((state) => state.setTarget);

  return useMutation({
    mutationFn: (id: string) => getCareerTarget(id),
    onSuccess: (result) => {
      setTarget(result);
      queryClient.setQueryData(queryKeys.careerTarget(result.jobTargetId), result);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not open target."));
    },
  });
}
