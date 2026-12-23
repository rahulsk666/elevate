import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/api/keys";
import { parseResume } from "@/api/resume";
import { getApiErrorMessage } from "@/lib/apiError";

export function useParseResume() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => parseResume(file),
    onSuccess: async (result) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.learnerSkills }),
        queryClient.invalidateQueries({ queryKey: queryKeys.profile }),
      ]);
      const count = result.skills.length;
      toast.success(
        count > 0
          ? `Imported ${count} skill${count === 1 ? "" : "s"} from resume`
          : "Resume processed"
      );
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not parse resume."));
    },
  });
}
