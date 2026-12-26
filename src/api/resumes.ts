import api, { AI_TIMEOUT_MS } from "@/lib/axios";
import type {
  Resume,
  ResumeSummary,
  TailorResumeInput,
  ImportResumeInput,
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

export async function createResume(input: {
  title: string;
  kind: "master" | "tailored";
  latexSource?: string;
  structuredData?: unknown;
}): Promise<Resume> {
  const { data } = await api.post<Resume>("/career/resumes", input, {
    timeout: AI_TIMEOUT_MS,
  });
  return data;
}

export async function updateResume(
  id: string,
  input: {
    title?: string;
    latexSource?: string;
    structuredData?: unknown;
  },
): Promise<Resume> {
  const { data } = await api.put<Resume>(`/career/resumes/${id}`, input);
  return data;
}

export async function deleteResume(id: string): Promise<void> {
  await api.delete(`/career/resumes/${id}`);
}

export async function setPrimaryResume(id: string): Promise<{ id: string; isPrimary: boolean }> {
  const { data } = await api.patch<{ id: string; isPrimary: boolean }>(
    `/career/resumes/${id}/primary`,
  );
  return data;
}

export async function importResume(
  file: File,
  input: ImportResumeInput = {},
): Promise<{
  id: string;
  title: string;
  kind: "master";
  isPrimary: boolean;
  compileStatus: string;
  generationId: string;
}> {
  const form = new FormData();
  form.append("file", file);
  if (input.jobTargetId) form.append("jobTargetId", input.jobTargetId);
  if (input.setPrimary !== undefined) form.append("setPrimary", String(input.setPrimary));
  const { data } = await api.post("/career/resumes/import", form, {
    timeout: AI_TIMEOUT_MS,
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function generateResumeFromProfile(): Promise<{
  id: string;
  title: string;
  kind: "master";
  isPrimary: boolean;
  generationId: string;
}> {
  const { data } = await api.post<{
    id: string;
    title: string;
    kind: "master";
    isPrimary: boolean;
    generationId: string;
  }>("/career/resumes/generate", {}, { timeout: AI_TIMEOUT_MS });
  return data;
}

export async function compileResume(id: string): Promise<{
  id: string;
  compileStatus: "ready";
  pdfStorageKey: string;
  log: string;
}> {
  const { data } = await api.post<{
    id: string;
    compileStatus: "ready";
    pdfStorageKey: string;
    log: string;
  }>(`/career/resumes/${id}/compile`, {}, { timeout: AI_TIMEOUT_MS });
  return data;
}

export async function getResumePdf(id: string): Promise<Blob> {
  const { data } = await api.get<Blob>(`/career/resumes/${id}/pdf`, {
    responseType: "blob",
    timeout: AI_TIMEOUT_MS,
  });
  return data;
}

export async function tailorResume(
  id: string,
  input: TailorResumeInput,
): Promise<{
  resume: {
    id: string;
    title: string;
    kind: "tailored";
    isPrimary: boolean;
    sourceResumeId: string | null;
    jobTargetId: string | null;
    jdText: string | null;
    compileStatus: string;
  };
  generationId: string;
}> {
  const { data } = await api.post(`/career/resumes/${id}/tailor`, input, {
    timeout: AI_TIMEOUT_MS,
  });
  return data;
}
