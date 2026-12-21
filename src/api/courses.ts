import api from "@/lib/axios";
import type { Course } from "@/types/types";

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
