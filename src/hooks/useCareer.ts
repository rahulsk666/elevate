import { useMutation } from "@tanstack/react-query";
import { createCareerTarget } from "@/api/career";
import { useCareerStore } from "@/stores/careerStore";

export function useCreateCareerTarget() {
  const setTarget = useCareerStore((state) => state.setTarget);

  return useMutation({
    mutationFn: (input: { title: string; jdText?: string }) =>
      createCareerTarget(input),
    onSuccess: (result) => {
      setTarget(result);
    },
  });
}
