import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/api/keys";
import { parseResume } from "@/api/resume";

export function useParseResume() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => parseResume(file),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.learnerSkills }),
        queryClient.invalidateQueries({ queryKey: queryKeys.profile }),
      ]);
    },
  });
}
