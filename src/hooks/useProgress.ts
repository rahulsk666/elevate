import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/api/keys";
import {
  getCourseProgress,
  getLessonProgress,
  updateLessonProgress,
} from "@/api/progress";
import { getApiErrorMessage } from "@/lib/apiError";
import { useAuthStore } from "@/stores/authStore";
import type { ProgressStatus } from "@/types/types";

export function useCoursesProgress(courseIds: string[]) {
  const status = useAuthStore((state) => state.status);

  return useQueries({
    queries: courseIds.map((courseId) => ({
      queryKey: queryKeys.courseProgress(courseId),
      queryFn: () => getCourseProgress(courseId),
      enabled: status === "authenticated" && Boolean(courseId),
    })),
  });
}

export function useLessonProgress(lessonId: string) {
  const status = useAuthStore((state) => state.status);

  return useQuery({
    queryKey: queryKeys.lessonProgress(lessonId),
    queryFn: () => getLessonProgress(lessonId),
    enabled: status === "authenticated" && Boolean(lessonId),
  });
}

export function useUpdateLessonProgress(lessonId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (status: ProgressStatus) => updateLessonProgress(lessonId, status),
    onSuccess: (progress) => {
      queryClient.setQueryData(queryKeys.lessonProgress(lessonId), progress);
      void queryClient.invalidateQueries({ queryKey: queryKeys.analyticsDashboard });
      void queryClient.invalidateQueries({ queryKey: ["progress", "course"] });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not update progress."));
    },
  });
}
