import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/api/keys";
import { getLesson, getLessonsByRoadmap } from "@/api/lessons";
import { getRoadmapsByCourse } from "@/api/roadmaps";
import { useAuthStore } from "@/stores/authStore";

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
