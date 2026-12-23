import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createCourse,
  deleteCourse,
  getCourse,
  getCourses,
  publishCourse,
  searchCourses,
  unpublishCourse,
  updateCourse,
} from "@/api/courses";
import { queryKeys } from "@/api/keys";
import { getApiErrorMessage } from "@/lib/apiError";
import { useAuthStore } from "@/stores/authStore";
import type { CreateCourseInput, UpdateCourseInput } from "@/types/types";

function invalidateCourseQueries(
  queryClient: ReturnType<typeof useQueryClient>,
  courseId?: string
) {
  void queryClient.invalidateQueries({ queryKey: queryKeys.courses });
  void queryClient.invalidateQueries({ queryKey: queryKeys.analyticsDashboard });
  if (courseId) {
    void queryClient.invalidateQueries({ queryKey: queryKeys.course(courseId) });
    void queryClient.invalidateQueries({
      queryKey: queryKeys.courseProgress(courseId),
    });
  }
}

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

export function useCreateCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateCourseInput) => createCourse(input),
    onSuccess: (course) => {
      invalidateCourseQueries(queryClient, course.id);
      toast.success("Course created");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not create course."));
    },
  });
}

export function useUpdateCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateCourseInput }) =>
      updateCourse(id, input),
    onSuccess: (course) => {
      invalidateCourseQueries(queryClient, course.id);
      toast.success("Course updated");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not update course."));
    },
  });
}

export function useDeleteCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteCourse(id),
    onSuccess: (_result, id) => {
      invalidateCourseQueries(queryClient, id);
      toast.success("Course deleted");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not delete course."));
    },
  });
}

export function usePublishCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => publishCourse(id),
    onSuccess: (course) => {
      invalidateCourseQueries(queryClient, course.id);
      toast.success("Course published");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not publish course."));
    },
  });
}

export function useUnpublishCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => unpublishCourse(id),
    onSuccess: (course) => {
      invalidateCourseQueries(queryClient, course.id);
      toast.success("Course unpublished");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not unpublish course."));
    },
  });
}
