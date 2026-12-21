import { useQuery } from "@tanstack/react-query";
import { getCourse, getCourses, searchCourses } from "@/api/courses";
import { queryKeys } from "@/api/keys";
import { useAuthStore } from "@/stores/authStore";

export function useCourses() {
  const status = useAuthStore((state) => state.status);

  return useQuery({
    queryKey: queryKeys.courses,
    queryFn: getCourses,
    enabled: status === "authenticated",
  });
}

export function useCourse(id: string) {
  const status = useAuthStore((state) => state.status);

  return useQuery({
    queryKey: queryKeys.course(id),
    queryFn: () => getCourse(id),
    enabled: status === "authenticated" && Boolean(id),
  });
}

export function useCourseSearch(title: string) {
  const status = useAuthStore((state) => state.status);
  const trimmed = title.trim();

  return useQuery({
    queryKey: trimmed ? queryKeys.courseSearch(trimmed) : queryKeys.courses,
    queryFn: () => (trimmed ? searchCourses(trimmed) : getCourses()),
    enabled: status === "authenticated",
  });
}
