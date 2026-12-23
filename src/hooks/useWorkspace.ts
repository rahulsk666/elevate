import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/api/keys";
import {
  createLesson,
  deleteLesson,
  getLesson,
  getLessonsByRoadmap,
  reorderLessons,
  updateLesson,
} from "@/api/lessons";
import {
  createRoadmap,
  deleteRoadmap,
  getRoadmapsByCourse,
  reorderRoadmaps,
  updateRoadmap,
} from "@/api/roadmaps";
import { getApiErrorMessage } from "@/lib/apiError";
import { useAuthStore } from "@/stores/authStore";
import type {
  CreateLessonInput,
  CreateRoadmapInput,
  UpdateLessonInput,
  UpdateRoadmapInput,
} from "@/types/types";

export function useCourseRoadmaps(courseId: string) {
  const status = useAuthStore((state) => state.status);

  return useQuery({
    queryKey: queryKeys.roadmaps(courseId),
    queryFn: () => getRoadmapsByCourse(courseId),
    enabled: status === "authenticated" && Boolean(courseId),
  });
}

export function useRoadmapLessons(roadmapId: string) {
  const status = useAuthStore((state) => state.status);

  return useQuery({
    queryKey: queryKeys.lessons(roadmapId),
    queryFn: () => getLessonsByRoadmap(roadmapId),
    enabled: status === "authenticated" && Boolean(roadmapId),
  });
}

export function useLesson(id: string) {
  const status = useAuthStore((state) => state.status);

  return useQuery({
    queryKey: queryKeys.lesson(id),
    queryFn: () => getLesson(id),
    enabled: status === "authenticated" && Boolean(id),
  });
}

function invalidateWorkspace(
  queryClient: ReturnType<typeof useQueryClient>,
  courseId: string,
  roadmapId?: string
) {
  void queryClient.invalidateQueries({ queryKey: queryKeys.roadmaps(courseId) });
  void queryClient.invalidateQueries({
    queryKey: queryKeys.courseProgress(courseId),
  });
  void queryClient.invalidateQueries({ queryKey: queryKeys.analyticsDashboard });
  if (roadmapId) {
    void queryClient.invalidateQueries({ queryKey: queryKeys.lessons(roadmapId) });
  }
}

export function useCreateRoadmap(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: Omit<CreateRoadmapInput, "course_id">) =>
      createRoadmap({ ...input, course_id: courseId }),
    onSuccess: () => {
      invalidateWorkspace(queryClient, courseId);
      toast.success("Roadmap added");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not add roadmap."));
    },
  });
}

export function useUpdateRoadmap(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateRoadmapInput }) =>
      updateRoadmap(id, input),
    onSuccess: () => {
      invalidateWorkspace(queryClient, courseId);
      toast.success("Roadmap updated");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not update roadmap."));
    },
  });
}

export function useDeleteRoadmap(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteRoadmap(id),
    onSuccess: (_result, id) => {
      invalidateWorkspace(queryClient, courseId, id);
      toast.success("Roadmap deleted");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not delete roadmap."));
    },
  });
}

export function useReorderRoadmaps(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (roadmapIds: string[]) => reorderRoadmaps(courseId, roadmapIds),
    onSuccess: () => invalidateWorkspace(queryClient, courseId),
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not reorder roadmaps."));
    },
  });
}

export function useCreateLesson(courseId: string, roadmapId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: Omit<CreateLessonInput, "roadmap_id">) =>
      createLesson({ ...input, roadmap_id: roadmapId }),
    onSuccess: () => {
      invalidateWorkspace(queryClient, courseId, roadmapId);
      toast.success("Lesson added");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not add lesson."));
    },
  });
}

export function useUpdateLesson(courseId: string, roadmapId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateLessonInput }) =>
      updateLesson(id, input),
    onSuccess: (lesson) => {
      invalidateWorkspace(queryClient, courseId, roadmapId);
      void queryClient.invalidateQueries({ queryKey: queryKeys.lesson(lesson.id) });
      toast.success("Lesson updated");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not update lesson."));
    },
  });
}

export function useDeleteLesson(courseId: string, roadmapId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteLesson(id),
    onSuccess: (_result, id) => {
      invalidateWorkspace(queryClient, courseId, roadmapId);
      void queryClient.invalidateQueries({ queryKey: queryKeys.lesson(id) });
      toast.success("Lesson deleted");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not delete lesson."));
    },
  });
}

export function useReorderLessons(courseId: string, roadmapId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (lessonIds: string[]) => reorderLessons(roadmapId, lessonIds),
    onSuccess: () => invalidateWorkspace(queryClient, courseId, roadmapId),
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not reorder lessons."));
    },
  });
}

export function useUpdateLessonById() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateLessonInput }) =>
      updateLesson(id, input),
    onSuccess: (lesson) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.lesson(lesson.id) });
      void queryClient.invalidateQueries({ queryKey: ["lessons"] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.analyticsDashboard });
      toast.success("Lesson updated");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not update lesson."));
    },
  });
}

export function useDeleteLessonById() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteLesson(id),
    onSuccess: (_result, id) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.lesson(id) });
      void queryClient.invalidateQueries({ queryKey: ["lessons"] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.analyticsDashboard });
      toast.success("Lesson deleted");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not delete lesson."));
    },
  });
}
