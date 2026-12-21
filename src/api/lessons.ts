import api from "@/lib/axios";
import type { Lesson } from "@/types/types";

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
