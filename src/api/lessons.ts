import api from "@/lib/axios";
import type {
  CreateLessonInput,
  Lesson,
  UpdateLessonInput,
} from "@/types/types";

export async function getLessonsByRoadmap(roadmapId: string): Promise<Lesson[]> {
  const { data } = await api.get<Lesson[]>(`/lesson/roadmap/${roadmapId}`);
  return data;
}

export async function getLesson(id: string): Promise<Lesson> {
  const { data } = await api.get<Lesson>(`/lesson/${id}`);
  return data;
}

export async function searchLessons(title: string): Promise<Lesson[]> {
  const { data } = await api.get<Lesson[]>("/lesson/search", {
    params: { title },
  });
  return data;
}

export async function createLesson(input: CreateLessonInput): Promise<Lesson> {
  const { data } = await api.post<Lesson>("/lesson", input);
  return data;
}

export async function updateLesson(
  id: string,
  input: UpdateLessonInput
): Promise<Lesson> {
  const { data } = await api.patch<Lesson>(`/lesson/${id}`, input);
  return data;
}

export async function deleteLesson(id: string): Promise<void> {
  await api.delete(`/lesson/${id}`);
}

export async function reorderLessons(
  roadmapId: string,
  lessonIds: string[]
): Promise<Lesson[]> {
  const { data } = await api.patch<Lesson[]>(`/lesson/roadmap/${roadmapId}/order`, {
    lessonIds,
  });
  return data;
}
