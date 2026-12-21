import api from "@/lib/axios";
import type { Roadmap } from "@/types/types";

export async function getRoadmapsByCourse(courseId: string): Promise<Roadmap[]> {
  const { data } = await api.get<Roadmap[]>(`/roadmap/course/${courseId}`);
  return data;
}

export async function searchRoadmaps(title: string): Promise<Roadmap[]> {
  const { data } = await api.get<Roadmap[]>("/roadmap/search", {
    params: { title },
  });
  return data;
}
