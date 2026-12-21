import api from "@/lib/axios";
import type { CourseProgress, LessonProgress, ProgressStatus } from "@/types/types";

export async function getCourseProgress(courseId: string): Promise<CourseProgress> {
  const { data } = await api.get<CourseProgress>(`/progress/course/${courseId}`);
  return data;
}

export async function getLessonProgress(lessonId: string): Promise<LessonProgress> {
  const { data } = await api.get<LessonProgress>(`/progress/lesson/${lessonId}`);
  return data;
}

export async function updateLessonProgress(
  lessonId: string,
  status: ProgressStatus
): Promise<LessonProgress> {
  const { data } = await api.put<LessonProgress>(`/progress/lesson/${lessonId}`, {
    status,
  });
  return data;
}
