import api from "@/lib/axios";
import type {
  Resume,
  ResumeCreateInput,
  ResumeSummary,
  ResumeUpdateInput,
  TailorResumeInput,
} from "@/types/types";

export async function listResumes(kind?: "master" | "tailored") {
  const { data } = await api.get<ResumeSummary[]>("/career/resumes", {
    params: kind ? { kind } : undefined,
  });
  return data;
}

export async function getResume(id: string): Promise<Resume> {
  const { data } = await api.get<Resume>(`/career/resumes/${id}`);
  return data;
}

export async function createResume(
  input: ResumeCreateInput,
): Promise<ResumeSummary> {
  const { data } = await api.post<ResumeSummary>("/career/resumes", input);
  return data;
}

export async function updateResume(
  id: string,
  input: ResumeUpdateInput,
): Promise<Resume> {
  const { data } = await api.put<Resume>(`/career/resumes/${id}`, input);
  return data;
}

export async function deleteResume(id: string): Promise<void> {
  await api.delete(`/career/resumes/${id}`);
}

export async function setPrimaryResume(
  id: string,
): Promise<{ id: string; isPrimary: boolean }> {
  const { data } = await api.patch<{ id: string; isPrimary: boolean }>(
    `/career/resumes/${id}/primary`,
  );
  return data;
}

export async function getResumeTex(id: string): Promise<string> {
  const { data } = await api.get<string>(`/career/resumes/${id}/tex`, {
    responseType: "text",
    headers: { Accept: "application/x-tex" },
  });
  return data;
}

export async function tailorResume(
  id: string,
  input: TailorResumeInput,
): Promise<{ resume: ResumeSummary; generationId: string }> {
  const { data } = await api.post<{
    resume: ResumeSummary;
    generationId: string;
  }>(`/career/resumes/${id}/tailor`, input);
  return data;
}
