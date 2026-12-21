import api from "@/lib/axios";
import type {
  CreateRoadmapInput,
  Roadmap,
  UpdateRoadmapInput,
} from "@/types/types";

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

export async function createRoadmap(input: CreateRoadmapInput): Promise<Roadmap> {
  const { data } = await api.post<Roadmap>("/roadmap", input);
  return data;
}

export async function updateRoadmap(
  id: string,
  input: UpdateRoadmapInput
): Promise<Roadmap> {
  const { data } = await api.patch<Roadmap>(`/roadmap/${id}`, input);
  return data;
}

export async function deleteRoadmap(id: string): Promise<void> {
  await api.delete(`/roadmap/${id}`);
}

export async function reorderRoadmaps(
  courseId: string,
  roadmapIds: string[]
): Promise<Roadmap[]> {
  const { data } = await api.patch<Roadmap[]>(`/roadmap/course/${courseId}/order`, {
    roadmapIds,
  });
  return data;
}
