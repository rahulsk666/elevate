import api from "@/lib/axios";
import type { Course, CreateCourseInput, UpdateCourseInput } from "@/types/types";

export async function getCourses(): Promise<Course[]> {
  const { data } = await api.get<Course[]>("/course");
  return data;
}

export async function getCourse(id: string): Promise<Course> {
  const { data } = await api.get<Course>(`/course/${id}`);
  return data;
}

export async function searchCourses(title: string): Promise<Course[]> {
  const { data } = await api.get<Course[]>("/course/search", {
    params: { title },
  });
  return data;
}

export async function createCourse(input: CreateCourseInput): Promise<Course> {
  const { data } = await api.post<Course>("/course", input);
  return data;
}

export async function updateCourse(
  id: string,
  input: UpdateCourseInput
): Promise<Course> {
  const { data } = await api.patch<Course>(`/course/${id}`, input);
  return data;
}

export async function deleteCourse(id: string): Promise<void> {
  await api.delete(`/course/${id}`);
}

export async function publishCourse(id: string): Promise<Course> {
  const { data } = await api.post<Course>(`/course/${id}/publish`);
  return data;
}

export async function unpublishCourse(id: string): Promise<Course> {
  const { data } = await api.post<Course>(`/course/${id}/unpublish`);
  return data;
}
